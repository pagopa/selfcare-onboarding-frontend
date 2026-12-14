import type { OnboardingRequestData } from '../../../types';

export const mockedOnboardingRequestData: Array<OnboardingRequestData> = [
  // Already approved onboarding request not expired
  {
    productId: 'prod-pagopa',
    status: 'COMPLETED',
    expiringDate: '2030-02-31T01:30:00.000-05:00',
    expirationDays: 30,
  },
  // Already rejected onboarding request not expired
  {
    productId: 'prod-pagopa',
    status: 'REJECTED',
    expiringDate: '2030-02-31T09:30:00.000-08:00',
    expirationDays: 30,
  },
  // Pending onboarding request not expired
  {
    productId: 'prod-pagopa',
    status: 'PENDING',
    expiringDate: '2030-04-31T01:30:00.000-05:00',
    expirationDays: 30,
  },
  // Expired onboarding request
  {
    productId: 'prod-pagopa',
    status: 'PENDING',
    expiringDate: '2024-02-31T09:30:00.000-08:00',
    expirationDays: 30,
  },
];

export const mockRecipientCodeValidation = [
  { code: 'A1B2C3', value: 'ACCEPTED' },
  { code: 'A2B3C4', value: 'ACCEPTED' },
  { code: 'A3B4C5', value: 'ACCEPTED' },
  { code: 'AABBC1', value: 'DENIED_NO_ASSOCIATION' },
  { code: '2A3B4C', value: 'DENIED_NO_BILLING' },
];
