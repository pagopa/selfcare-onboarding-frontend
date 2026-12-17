import axios, { AxiosAdapter, AxiosError, AxiosHeaders, AxiosResponse } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ENV } from '../../utils/env';
import { fetchAllWithLogs, fetchWithLogs } from '../api-utils';

vi.mock('@pagopa/selfcare-common-frontend/lib/utils/storage', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  storageTokenOps: { read: () => 'session-token' },
}));

const config = { headers: new AxiosHeaders() };

const okResponse = (data: unknown): AxiosResponse => ({
  data,
  status: 200,
  statusText: 'OK',
  headers: {},
  config,
});

const httpError = (status: number | undefined) =>
  // The interceptor must also handle responses without a status, so the type is bypassed
  new AxiosError('Request failed', 'ERR_BAD_REQUEST', config, undefined, {
    ...okResponse({}),
    status,
  } as AxiosResponse);

describe('api-utils', () => {
  const originalAdapter = axios.defaults.adapter;
  const originalLocation = window.location;
  const adapter = vi.fn<AxiosAdapter>();
  const onRedirectToLogin = vi.fn();

  beforeEach(() => {
    vi.stubEnv('VITE_MOCK_API', 'false');
    axios.defaults.adapter = adapter;
  });

  afterEach(() => {
    axios.defaults.adapter = originalAdapter;
    Object.defineProperty(window, 'location', { value: originalLocation, configurable: true });
    vi.unstubAllEnvs();
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('sends the request to the resolved url with the bearer token', async () => {
    adapter.mockResolvedValue(okResponse({ id: 'prod-io' }));

    const response = await fetchWithLogs(
      { endpoint: 'ONBOARDING_VERIFY_PRODUCT', endpointParams: { productId: 'prod-io' } },
      { method: 'GET', params: { lang: 'it' } },
      onRedirectToLogin
    );

    expect((response as AxiosResponse).data).toEqual({ id: 'prod-io' });
    const request = adapter.mock.calls[0][0];
    expect(request.url).toBe(`${ENV.URL_API.ONBOARDING}/product/prod-io`);
    expect(request.params).toEqual({ lang: 'it' });
    expect(request.headers.Authorization).toBe('Bearer session-token');
    expect(onRedirectToLogin).not.toHaveBeenCalled();
  });

  it('runs every request and returns all the responses', async () => {
    adapter.mockResolvedValueOnce(okResponse('first')).mockResolvedValueOnce(okResponse('second'));

    const responses = await fetchAllWithLogs(
      [
        { path: { endpoint: 'VERIFY_ONBOARDING' }, config: { method: 'HEAD' } },
        {
          path: { endpoint: 'ONBOARDING_VERIFY_PRODUCT', endpointParams: { productId: 'prod-pn' } },
          config: { method: 'GET' },
        },
      ],
      onRedirectToLogin
    );

    expect((responses as Array<AxiosResponse>).map((r) => r.data)).toEqual(['first', 'second']);
    expect(adapter.mock.calls[0][0].url).toBe(`${ENV.URL_API.ONBOARDING}/institutions/onboarding`);
  });

  it('redirects to login and logs out on 401', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout'] });
    const assign = vi.fn();
    Object.defineProperty(window, 'location', {
      value: { ...originalLocation, assign },
      configurable: true,
    });
    adapter.mockRejectedValue(httpError(401));

    const response = await fetchWithLogs(
      { endpoint: 'VERIFY_ONBOARDING' },
      { method: 'HEAD' },
      onRedirectToLogin
    );

    expect((response as AxiosError).response?.status).toBe(401);
    expect(onRedirectToLogin).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(2000);
    expect(assign).toHaveBeenCalledWith(ENV.URL_FE.LOGOUT);
  });

  it('returns other http errors without redirecting to login', async () => {
    adapter.mockRejectedValue(httpError(404));

    const response = await fetchWithLogs(
      { endpoint: 'VERIFY_ONBOARDING' },
      { method: 'HEAD' },
      onRedirectToLogin
    );

    expect((response as AxiosError).response?.status).toBe(404);
    expect(onRedirectToLogin).not.toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledWith(response);
  });

  it.each([
    ['a network error', new AxiosError('Network Error', 'ERR_NETWORK'), 'warn', /NETWORK_ERROR/],
    ['a timeout', new AxiosError('timeout of 0ms exceeded'), 'warn', /NETWORK_ERROR/],
    ['an error without response', new AxiosError('boom'), 'error', /UNKNOWN_ERROR/],
    ['an http error without status', httpError(undefined), 'error', /CRITICAL/],
  ] as const)('reports %s', async (_label, error, level, message) => {
    adapter.mockRejectedValue(error);

    const response = await fetchWithLogs(
      { endpoint: 'VERIFY_ONBOARDING' },
      { method: 'HEAD' },
      onRedirectToLogin
    );

    expect(response).toBe(error);
    expect(console[level]).toHaveBeenCalledWith(expect.stringMatching(message), expect.any(Object));
  });

  it('fails fast on an unknown endpoint', async () => {
    await expect(
      fetchWithLogs(
        // Simulates a caller passing an endpoint missing from constants.ts
        { endpoint: 'NOT_EXISTING' as 'VERIFY_ONBOARDING' },
        { method: 'GET' },
        onRedirectToLogin
      )
    ).rejects.toThrow('The endpoint NOT_EXISTING does not exist in constants.ts');
    expect(adapter).not.toHaveBeenCalled();
  });
});
