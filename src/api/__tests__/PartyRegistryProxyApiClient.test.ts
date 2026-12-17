import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { store } from '../../redux/store';
import { PartyRegistryProxyApi as api } from '../PartyRegistryProxyApiClient';

vi.unmock('../PartyRegistryProxyApiClient');

const { fetchMock } = vi.hoisted(() => ({ fetchMock: vi.fn() }));

vi.mock('@pagopa/selfcare-common-frontend/lib/utils/api-utils', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  buildFetchApi: () => fetchMock,
}));

vi.mock('@pagopa/selfcare-common-frontend/lib/utils/storage', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  storageTokenOps: { read: () => 'session-token' },
}));

const baseUrl = 'http://api.selfcare/party-registry-proxy/v1';

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

const requestedUrl = () => String(fetchMock.mock.calls[0][0]);

const requestedHeaders = () => fetchMock.mock.calls[0][1].headers;

describe('PartyRegistryProxyApi', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_MOCK_API', 'false');
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('returns the decoded body of a successful call, sending the session token', async () => {
    const taxonomy = { code: '058091', desc: 'Roma - Comune' };
    fetchMock.mockResolvedValue(jsonResponse(200, [taxonomy]));

    await expect(api.getTaxonomiesByQuery('Roma')).resolves.toEqual([taxonomy]);

    expect(requestedUrl()).toBe(`${baseUrl}/geotaxonomies?description=Roma`);
    expect(requestedHeaders()).toMatchObject({ Authorization: 'Bearer session-token' });
  });

  it.each([
    ['getLocationByCode', () => api.getLocationByCode('058091'), '/geotaxonomies/058091'],
    [
      'findInstitution',
      () => api.findInstitution('c_h501', 'IPA', 'L6,L4'),
      '/institutions/c_h501?origin=IPA&categories=L6%2CL4',
    ],
    ['getUoInfo', () => api.getUoInfo('UO1'), '/uo/UO1'],
    ['getUoList', () => api.getUoList('TAX'), '/uo?taxCodeInvoicing=TAX'],
    [
      'searchInstitutions',
      () => api.searchInstitutions({ search: 'roma', page: 1, limit: 10, categories: 'L6' }),
      '/institutions?search=roma&page=1&limit=10&categories=L6',
    ],
    [
      'searchSaParties',
      () => api.searchSaParties({ search: 'sa', page: 1, limit: 10 }),
      '/stations?search=sa&page=1&limit=10',
    ],
    [
      'searchInsuranceCompanies',
      () => api.searchInsuranceCompanies({ search: 'ins', page: 1, limit: 10 }),
      '/insurance-companies?search=ins&page=1&limit=10',
    ],
    ['getAooInfo', () => api.getAooInfo('AOO1', 'L6,L4'), '/aoo/AOO1?categories=L6%2CL4'],
    ['getSaPartyByTaxId', () => api.getSaPartyByTaxId('SA1'), '/stations/SA1'],
    ['getInsuranceByTaxId', () => api.getInsuranceByTaxId('IV1'), '/insurance-companies/IV1'],
    [
      'getInfocamereByTaxCode',
      () => api.getInfocamereByTaxCode('TC1', 'prod-io'),
      '/infocamere-pdnd/institution/TC1?productId=prod-io',
    ],
    [
      'getVisuraByTaxCode',
      () => api.getVisuraByTaxCode('TC2', 'prod-io'),
      '/infocamere-pdnd/institution/TC2?productId=prod-io',
    ],
    [
      'getVisuraByRea',
      () => api.getVisuraByRea('RM-1', 'prod-io'),
      '/infocamere-pdnd/institutions/rea/RM-1?productId=prod-io',
    ],
  ])(
    '%s calls the expected endpoint and rejects on a forbidden response',
    async (_, call, path) => {
      fetchMock.mockResolvedValue(jsonResponse(403, {}));

      await expect(call()).rejects.toBeDefined();

      expect(requestedUrl()).toBe(`${baseUrl}${path}`);
    }
  );

  it('notifies an expired session when the token is not valid', async () => {
    vi.useFakeTimers();
    fetchMock.mockResolvedValue(jsonResponse(401, {}));

    void api.getUoInfo('UO1');

    await vi.waitFor(() =>
      expect(store.getState().appState.errors).toContainEqual(
        expect.objectContaining({ techDescription: 'token expired or not valid', blocking: false })
      )
    );
    vi.useRealTimers();
  });
});
