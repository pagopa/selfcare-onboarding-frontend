import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import '../../../locale';
import { ConfirmRegistrationStep0 } from '../ConfirmRegistrationStep0';

it.each([
  [90, 90],
  [undefined, 30],
])('renders the agreement upload deadline with expirationDays=%s', (expirationDays, expectedDays) => {
  render(
    <ConfirmRegistrationStep0
      onboardingId="onboarding-1"
      translationKeyValue="product"
      expirationDays={expirationDays}
      setLoading={vi.fn()}
      forward={vi.fn()}
    />
  );

  expect(screen.getByText(`entro ${expectedDays} giorni.`)).toBeInTheDocument();
});
