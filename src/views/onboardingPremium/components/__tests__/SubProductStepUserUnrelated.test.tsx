import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { expect, it, vi } from 'vitest';
import { onExitPremiumFlow } from '../../../../services/subProductServices';
import SubProductStepUserUnrelated from '../SubProductStepUserUnrelated';

vi.mock('../../../../services/subProductServices', () => ({
  onExitPremiumFlow: vi.fn(),
}));

const renderStep = () =>
  render(
    <MemoryRouter initialEntries={['/premium']}>
      <Routes>
        <Route
          path="/premium"
          element={
            <SubProductStepUserUnrelated
              product={{ id: 'prod-io', title: 'App IO', status: 'ACTIVE' }}
              subProduct={{ id: 'prod-io-premium', title: 'Premium', status: 'ACTIVE' }}
              productId="prod-io"
            />
          }
        />
        <Route path="/onboarding/:productId" element={<div>onboarding product page</div>} />
      </Routes>
    </MemoryRouter>
  );

it('leads to the onboarding of the base product', () => {
  renderStep();

  expect(screen.getByText('Non puoi aderire a Premium')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Vai all’adesione' }));

  expect(screen.getByText('onboarding product page')).toBeInTheDocument();
});

it('exits the premium flow from the home button', () => {
  renderStep();

  fireEvent.click(screen.getByRole('button', { name: 'Torna alla home' }));

  expect(onExitPremiumFlow).toHaveBeenCalledWith('prod-io');
});
