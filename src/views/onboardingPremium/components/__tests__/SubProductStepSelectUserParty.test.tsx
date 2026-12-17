import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SelfcareParty } from '../../../../../types';
import { SubProductStepSelectUserParty } from '../SubProductStepSelectUserParty';

const party = (id: string, description: string): SelfcareParty => ({
  id,
  description,
  userRole: 'ADMIN',
});

const parties = [
  party('p1', 'Comune di Milano'),
  party('p2', 'Comune di Roma'),
  party('p3', 'Regione Lazio'),
  party('p4', 'Comune di Torino'),
];

const renderStep = (userParties: Array<SelfcareParty>) => {
  const forward = vi.fn();
  render(
    <MemoryRouter>
      <SubProductStepSelectUserParty
        subProduct={{ id: 'prod-io-premium', title: 'Premium', status: 'ACTIVE' }}
        parties={userParties}
        productId="prod-io"
        subProductId="prod-io-premium"
        forward={forward}
      />
    </MemoryRouter>
  );
  return forward;
};

const continueButton = () => screen.getByRole('button', { name: 'Continua' });

describe('SubProductStepSelectUserParty', () => {
  afterEach(() => {
    window.history.pushState({}, '', '/');
  });

  it('filters the parties and forwards the selected one', () => {
    const forward = renderStep(parties);
    expect(continueButton()).toBeDisabled();

    fireEvent.change(screen.getByLabelText('Cerca ente'), { target: { value: 'comune di' } });
    expect(screen.queryByText('Regione Lazio')).not.toBeInTheDocument();
    expect(screen.getByText('Comune di Roma')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Comune di Roma'));
    fireEvent.click(continueButton());

    expect(forward).toHaveBeenCalledWith(parties[1]);
  });

  it('shows no results and restores the list when the search is cleared', () => {
    renderStep(parties);

    fireEvent.change(screen.getByLabelText('Cerca ente'), { target: { value: 'Napoli' } });
    expect(screen.getByText('Nessun risultato')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Cerca ente'), { target: { value: '' } });
    expect(screen.getAllByText(/Comune di|Regione/)).toHaveLength(4);

    fireEvent.change(screen.getByLabelText('Cerca ente'), { target: { value: 'Napoli' } });
    fireEvent.click(screen.getByLabelText('removeSelectionIcon'));
    expect(screen.getAllByText(/Comune di|Regione/)).toHaveLength(4);
    expect(continueButton()).toBeDisabled();
  });

  it('preselects the only party without showing the search', () => {
    const forward = renderStep([parties[0]]);

    expect(screen.queryByLabelText('Cerca ente')).not.toBeInTheDocument();
    fireEvent.click(continueButton());

    expect(forward).toHaveBeenCalledWith(parties[0]);
  });

  it('forwards the party requested in the query string', () => {
    window.history.pushState({}, '', '/?partyId=p3');
    const forward = renderStep(parties);

    expect(forward).toHaveBeenCalledWith(parties[2]);
  });

  it('forwards without a party when the requested one is not available', () => {
    window.history.pushState({}, '', '/?partyId=unknown');
    const forward = renderStep(parties);

    expect(forward).toHaveBeenCalledWith();
  });

  it('forwards without a party from the help link', () => {
    const forward = renderStep(parties);

    fireEvent.click(screen.getByText('Scopri perché'));

    expect(forward).toHaveBeenCalledWith();
  });
});
