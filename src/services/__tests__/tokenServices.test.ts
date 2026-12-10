import { beforeEach, expect, it, vi } from 'vitest';
import { OnboardingApi } from '../../api/OnboardingApiClient';
import { buildInstitutionInfo, buildOnboardingRequestResource } from '../../utils/test/builders';
import { getOnboardingInfo, verifyRequest } from '../tokenServices';

vi.mock('../../api/OnboardingApiClient', () => ({
  OnboardingApi: {
    retrieveOnboardingRequest: vi.fn(),
    verifyOnboarding: vi.fn(),
  },
}));

const setInstitutionId = vi.fn();
const setLoading = vi.fn();
const setOutcomeContentState = vi.fn();
const setRequestData = vi.fn();
const setRequiredLogin = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
});

it('test getOnboardingInfo success', async () => {
  vi.mocked(OnboardingApi.retrieveOnboardingRequest).mockResolvedValue({
    ...buildOnboardingRequestResource({
      institutionInfo: buildInstitutionInfo({ id: 'inst-123' }),
    }),
  });

  await getOnboardingInfo('onb-1', setInstitutionId, setLoading, setOutcomeContentState);

  expect(OnboardingApi.retrieveOnboardingRequest).toHaveBeenCalledWith('onb-1');
  expect(setLoading).toHaveBeenNthCalledWith(1, true);
  expect(setLoading).toHaveBeenLastCalledWith(false);
  expect(setInstitutionId).toHaveBeenCalledWith('inst-123');
  expect(setOutcomeContentState).toHaveBeenCalledWith('success');
});

it('test getOnboardingInfo failure', async () => {
  vi.mocked(OnboardingApi.retrieveOnboardingRequest).mockRejectedValue(new Error('boom'));

  await getOnboardingInfo('onb-1', setInstitutionId, setLoading, setOutcomeContentState);

  expect(setLoading).toHaveBeenNthCalledWith(1, true);
  expect(setLoading).toHaveBeenLastCalledWith(false);
  expect(setInstitutionId).not.toHaveBeenCalled();
  expect(setOutcomeContentState).toHaveBeenCalledWith('error');
});

it('test verifyRequest with outcome notFound', async () => {
  await verifyRequest({
    onboardingId: undefined,
    setOutcomeContentState,
    setRequestData,
    setRequiredLogin,
  });
  expect(OnboardingApi.verifyOnboarding).not.toHaveBeenCalled();
  expect(setOutcomeContentState).toHaveBeenCalledWith('notFound');
});

it('test verifyRequest with outcome alreadyCompleted', async () => {
  vi.mocked(OnboardingApi.verifyOnboarding).mockResolvedValue({
    status: 'COMPLETED',
    expiringDate: new Date(Date.now() + 86_400_000),
  });

  await verifyRequest({
    onboardingId: 'onb-1',
    setOutcomeContentState,
    setRequestData,
    setRequiredLogin,
  });

  expect(setOutcomeContentState).toHaveBeenCalledWith('alreadyCompleted');
  expect(setRequestData).toHaveBeenCalled();
});

it('test verifyRequest with outcome alreadyRejected', async () => {
  vi.mocked(OnboardingApi.verifyOnboarding).mockResolvedValue({
    status: 'REJECTED',
    expiringDate: new Date(Date.now() + 86_400_000),
  });

  await verifyRequest({
    onboardingId: 'onb-1',
    setOutcomeContentState,
    setRequestData,
    setRequiredLogin,
  });

  expect(setOutcomeContentState).toHaveBeenCalledWith('alreadyRejected');
});

it('test verifyRequest with outcome toBeCompleted', async () => {
  vi.mocked(OnboardingApi.verifyOnboarding).mockResolvedValue({
    status: 'PENDING',
    expiringDate: new Date(Date.now() + 86_400_000),
    expirationDays: 30,
  });

  await verifyRequest({
    onboardingId: 'onb-1',
    setOutcomeContentState,
    setRequestData,
    setRequiredLogin,
  });

  expect(setOutcomeContentState).toHaveBeenCalledWith('toBeCompleted');
  expect(setRequestData).toHaveBeenCalledWith(expect.objectContaining({ expirationDays: 30 }));
});

it('test verifyRequest with outcome expired', async () => {
  vi.mocked(OnboardingApi.verifyOnboarding).mockResolvedValue({
    status: 'PENDING',
    expiringDate: new Date(Date.now() - 86_400_000),
  });

  await verifyRequest({
    onboardingId: 'onb-1',
    setOutcomeContentState,
    setRequestData,
    setRequiredLogin,
  });

  expect(setOutcomeContentState).toHaveBeenCalledWith('expired');
});

it('test verifyRequest with outcome notFound', async () => {
  const fakeError = { response: { status: 409 } };
  vi.mocked(OnboardingApi.verifyOnboarding).mockRejectedValue(fakeError);

  await verifyRequest({
    onboardingId: 'onb-1',
    setOutcomeContentState,
    setRequestData,
    setRequiredLogin,
  });

  expect(setOutcomeContentState).toHaveBeenCalledWith('notFound');
});

it.each([
  [403, 'notAllowed'],
  [500, 'genericError'],
  [404, 'notFound'],
])('test verifyRequest with detailedErrors maps status %i to %s', async (httpStatus, outcome) => {
  vi.mocked(OnboardingApi.verifyOnboarding).mockRejectedValue(
    Object.assign(new Error('fail'), { httpStatus })
  );

  await verifyRequest({
    onboardingId: 'onb-1',
    setOutcomeContentState,
    setRequestData,
    setRequiredLogin,
    detailedErrors: true,
  });

  expect(setOutcomeContentState).toHaveBeenCalledWith(outcome);
});

it('test verifyRequest without detailedErrors keeps notFound for server errors', async () => {
  vi.mocked(OnboardingApi.verifyOnboarding).mockRejectedValue(
    Object.assign(new Error('fail'), { httpStatus: 500 })
  );

  await verifyRequest({
    onboardingId: 'onb-1',
    setOutcomeContentState,
    setRequestData,
    setRequiredLogin,
  });

  expect(setOutcomeContentState).toHaveBeenCalledWith('notFound');
});

it.each([
  [
    'nested JSON detail as received',
    {
      httpStatus: 400,
      httpBody: {
        title: 'Bad Request',
        status: 400,
        detail:
          '{"detail":"Original document information not found","instance":null,"status":400,"title":"002-1008","type":null}',
      },
    },
    '{"detail":"Original document information not found","instance":null,"status":400,"title":"002-1008","type":null}',
  ],
  [
    'title without detail',
    { httpStatus: 503, httpBody: { title: 'Service Unavailable' } },
    'Service Unavailable',
  ],
  ['status with empty body', { httpStatus: 404, httpBody: '' }, '404'],
  ['error message without response', { message: 'Network Error' }, 'Network Error'],
])('test verifyRequest passes the backend error detail (%s)', async (_, errorProps, expected) => {
  vi.mocked(OnboardingApi.verifyOnboarding).mockRejectedValue(
    Object.assign(new Error('fail'), errorProps)
  );
  const setErrorDescription = vi.fn();

  await verifyRequest({
    onboardingId: 'onb-1',
    setOutcomeContentState,
    setRequestData,
    setRequiredLogin,
    detailedErrors: true,
    setErrorDescription,
  });

  expect(setErrorDescription).toHaveBeenCalledWith(expected);
});
