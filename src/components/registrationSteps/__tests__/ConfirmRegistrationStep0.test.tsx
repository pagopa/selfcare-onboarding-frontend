import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import '../../../locale';
import { ConfirmRegistrationStep0 } from '../ConfirmRegistrationStep0';

it('renders the agreement upload deadline from expirationDays', () => {
  render(
    <ConfirmRegistrationStep0
      onboardingId="onboarding-1"
      translationKeyValue="product"
      expirationDays={30}
      setLoading={vi.fn()}
      forward={vi.fn()}
    />
  );

  expect(screen.getByText('entro 30 giorni.')).toBeInTheDocument();
});
