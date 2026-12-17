import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ENV } from '../../../../utils/env';
import { SubProductStepNoParties } from '../SubProductStepNoParties';

describe('SubProductStepNoParties', () => {
  const originalLocation = window.location;
  const assign = vi.fn();

  const mockLocation = (search: string) =>
    Object.defineProperty(window, 'location', {
      value: { ...originalLocation, search, assign },
      configurable: true,
    });

  const renderStep = () => {
    const setActiveStep = vi.fn();
    render(
      <SubProductStepNoParties
        subProduct={{ id: 'prod-io-premium', title: 'Premium', status: 'ACTIVE' }}
        activeStep={1}
        setActiveStep={setActiveStep}
      />
    );
    return setActiveStep;
  };

  beforeEach(() => mockLocation(''));

  afterEach(() => {
    Object.defineProperty(window, 'location', { value: originalLocation, configurable: true });
    vi.clearAllMocks();
  });

  it('goes to the next step from the help link', () => {
    const setActiveStep = renderStep();

    expect(screen.getByText('Nessun ente disponibile')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Scopri perché'));

    expect(setActiveStep).toHaveBeenCalledWith(2);
  });

  it('goes back to the dashboard', () => {
    renderStep();

    fireEvent.click(screen.getByRole('button', { name: 'Indietro' }));

    expect(assign).toHaveBeenCalledWith(ENV.URL_FE.DASHBOARD);
  });

  it('goes back to the dashboard of the party requested in the query string', () => {
    mockLocation('?partyId=party-1');
    renderStep();

    fireEvent.click(screen.getByRole('button', { name: 'Indietro' }));

    expect(assign).toHaveBeenCalledWith(`${ENV.URL_FE.DASHBOARD}/party-1`);
  });
});
