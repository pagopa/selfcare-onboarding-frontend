import '@testing-library/jest-dom';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, test, vi } from 'vitest';
import '../../../locale';
import { PRODUCT_IDS } from '../../../utils/constants';
import { ENV } from '../../../utils/env';
import {
  executeStepAddAdmin,
  executeStepAddApplicantEmailForm,
  executeStepAddManager,
} from '../../../utils/test/stepUsers-test';
import { verifySubmit } from '../../../utils/test/verifySubmit-test';
import { phaseOutProductResponse, respondWith } from './shared/apiOverrides';
import {
  executeBack,
  executeStepAdditionalGpuInformations,
  executeStepAdditionalInfo,
  executeStepBillingData,
  executeStepContractsSummary,
  executeStepInstitutionType,
  executeStepSearchParty,
  renderComponent,
  waitForSearchFormToSettle,
} from './shared/stepHelpers';
import {
  fetchWithLogsSpy,
  mockedLocation,
  setupTestHooks,
} from './shared/testSetup';

// Characterization tests: they pin down the current navigation of the OnboardingProduct wizard
// (step transitions, back targets and entry points) so that it can be refactored safely.

vi.setConfig({ testTimeout: 80000 });

// externalId of the 'AGENCY X' IPA party served by the shared mocks
const AGENCY_X_EXTERNAL_ID = 'id';

// Titles identifying each wizard step (it locale)
const INSTITUTION_TYPE_TITLE = 'Seleziona il tipo di ente che rappresenti';
const SEARCH_PARTY_TITLE = 'Cerca il tuo ente';
const SEARCH_PARTY_CONFIRM_TITLE = 'Conferma l’ente selezionato';
const CONTRACTS_SUMMARY_TITLE = 'Prepara i documenti';
const BILLING_TITLE = 'Inserisci i dati dell’ente';
const ADDITIONAL_GPU_INFO_TITLE = 'Seleziona tra le opzioni quella che descrive il tuo ente.';
const ADDITIONAL_INFO_TITLE =
  'Scegli l’opzione che descrive il tuo ente. Se nessuna è appropriata, seleziona “Altro” e inserisci maggiori dettagli.';
const MANAGER_TITLE = 'Indica il Legale Rappresentante';
const ADMIN_TITLE = "Indica l'Amministratore";
const AGGREGATES_IO_TITLE = 'Indica i soggetti aggregati per IO';
const APPLICANT_EMAIL_TITLE = 'Indica la tua email';

const mockedNavigateBack = vi.fn();

// Only history-back navigations are intercepted; every other navigate call stays real.
vi.mock('react-router', async () => {
  const actual = await vi.importActual<typeof import('react-router')>('react-router');
  return {
    ...actual,
    useNavigate: () => {
      const navigate = actual.useNavigate();
      return (to: unknown, options?: unknown) =>
        typeof to === 'number'
          ? mockedNavigateBack(to)
          : (navigate as (to: unknown, options?: unknown) => void)(to, options);
    },
  };
});
vi.mock('axios');

setupTestHooks(() => {
  mockedLocation.assign.mockClear();
  mockedNavigateBack.mockClear();
});

// Lighter than executeStepSearchParty: it does not assert on the number of API calls, which
// changes when the flow is re-entered or started from the dashboard.
const selectPartyByBusinessName = async (partyName: string, isAggregator: boolean = false) => {
  await waitFor(() => screen.getByText(SEARCH_PARTY_TITLE));
  await waitForSearchFormToSettle();
  if (isAggregator) {
    fireEvent.click(screen.getByLabelText('Sono un ente aggregatore'));
  }
  fireEvent.change(document.getElementById('Parties') as HTMLElement, {
    target: { value: 'XXX' },
  });
  fireEvent.click(await waitFor(() => screen.getByText(partyName)));

  const continueButton = screen.getByRole('button', { name: 'Continua' });
  await waitFor(() => expect(continueButton).toBeEnabled());
  fireEvent.click(continueButton);

  if (isAggregator) {
    await waitFor(() => screen.getByText(/Stai richiedendo l’adesione come ente aggregatore per /));
    fireEvent.click(screen.getAllByText('Continua')[1]);
  }
};

const clickContinue = async () => {
  const continueButton = screen.getByRole('button', { name: 'Continua' });
  await waitFor(() => expect(continueButton).toBeEnabled());
  fireEvent.click(continueButton);
};

// Unlike executeStepUploadAggregates, it does not expect the onboarding to be submitted afterwards.
const uploadAggregatesAndContinue = async () => {
  await waitFor(() => screen.getByText(AGGREGATES_IO_TITLE));
  await userEvent.upload(
    document.getElementById('file-uploader') as HTMLElement,
    new File(['csv data'], 'aggregates.csv', { type: 'multipart/form-data' })
  );
  await clickContinue();
};

describe('Outcome pages', () => {
  test('A1: a product in phase-out shows the phase-out error page', async () => {
    respondWith('ONBOARDING_VERIFY_PRODUCT', phaseOutProductResponse(PRODUCT_IDS.PAGOPA));

    renderComponent(PRODUCT_IDS.PAGOPA);

    await waitFor(() => screen.getByText(/a breve non sarà/));
    expect(screen.queryByText(INSTITUTION_TYPE_TITLE)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Torna alla home' }));
    expect(mockedLocation.assign).toHaveBeenCalledWith(ENV.URL_FE.LANDING);
  });

  test('A2: a pricing plan other than FA shows the invalid pricing plan page', async () => {
    mockedLocation.search = '?pricingPlan=XX';

    renderComponent(PRODUCT_IDS.PAGOPA);

    await waitFor(() => screen.getByText(/Non riusciamo a trovare la pagina che stai cercando/));
    expect(screen.queryByText(INSTITUTION_TYPE_TITLE)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Torna alla home' }));
    expect(mockedLocation.assign).toHaveBeenCalledWith(ENV.URL_FE.LANDING);
  });
});

describe('Entry points from URL', () => {
  test('A3: institutionType=PT in query lands on the tech partner billing data step', async () => {
    mockedLocation.search = '?institutionType=PT';

    renderComponent(PRODUCT_IDS.PAGOPA);

    await waitFor(() => screen.getByText(BILLING_TITLE));
    screen.getByText(/Serviranno a registrarti come Partner tecnologico/);
    expect(screen.queryByText(INSTITUTION_TYPE_TITLE)).not.toBeInTheDocument();

    await executeBack(INSTITUTION_TYPE_TITLE);
  });

  test('A4: a subunit in hash for a product other than SEND redirects to the dashboard', async () => {
    mockedLocation.hash = '#subunitType=AOO&subunitCode=A356E00';

    renderComponent(PRODUCT_IDS.PAGOPA);

    await waitFor(() => expect(mockedLocation.assign).toHaveBeenCalledWith(ENV.URL_FE.DASHBOARD));
  });

  test('A13: coming from dashboard (partyExternalId), back from billing data returns to the institution type step', async () => {
    mockedLocation.search = `?pricingPlan=FA&partyExternalId=${AGENCY_X_EXTERNAL_ID}`;

    renderComponent(PRODUCT_IDS.IO);
    await executeStepInstitutionType(PRODUCT_IDS.IO, 'PA');
    await selectPartyByBusinessName('AGENCY X');
    await waitFor(() => screen.getByText(BILLING_TITLE));

    await executeBack(INSTITUTION_TYPE_TITLE);
  });
});

describe('Exit modal', () => {
  test('A5: back from the institution type step opens the exit modal; cancel closes it, exit goes back in history', async () => {
    mockedLocation.search = `?pricingPlan=FA&partyExternalId=${AGENCY_X_EXTERNAL_ID}`;

    renderComponent(PRODUCT_IDS.IO);
    await waitFor(() => screen.getByText(INSTITUTION_TYPE_TITLE));

    fireEvent.click(screen.getByRole('button', { name: 'Indietro' }));
    await waitFor(() => screen.getByText('Vuoi davvero uscire?'));
    fireEvent.click(screen.getByRole('button', { name: 'Annulla' }));
    await waitFor(() => expect(screen.queryByText('Vuoi davvero uscire?')).not.toBeInTheDocument());
    expect(mockedNavigateBack).not.toHaveBeenCalled();
    screen.getByText(INSTITUTION_TYPE_TITLE);

    fireEvent.click(screen.getByRole('button', { name: 'Indietro' }));
    await waitFor(() => screen.getByText('Vuoi davvero uscire?'));
    fireEvent.click(screen.getByRole('button', { name: 'Esci' }));
    expect(mockedNavigateBack).toHaveBeenCalledExactlyOnceWith(-1);
  });

  test('A15: back from the search party step returns to the institution type step', async () => {
    renderComponent(PRODUCT_IDS.IO);
    await executeStepInstitutionType(PRODUCT_IDS.IO, 'PA');
    await waitFor(() => screen.getByText(SEARCH_PARTY_TITLE));

    await executeBack(INSTITUTION_TYPE_TITLE);
  });

  test('A16: when the institution type step is skipped, back from the search party step opens the exit modal', async () => {
    renderComponent(PRODUCT_IDS.SEND);
    await executeStepInstitutionType(PRODUCT_IDS.SEND, 'PA');

    fireEvent.click(screen.getByRole('button', { name: 'Indietro' }));
    await waitFor(() => screen.getByText('Vuoi davvero uscire?'));
    expect(screen.queryByText(INSTITUTION_TYPE_TITLE)).not.toBeInTheDocument();
  });
});

describe('Back navigation by institution type', () => {
  test('A6: PA – admins → manager → billing data → search party', async () => {
    renderComponent(PRODUCT_IDS.IO);
    await executeStepInstitutionType(PRODUCT_IDS.IO, 'PA');
    await executeStepSearchParty(
      PRODUCT_IDS.IO,
      'PA',
      'AGENCY X',
      'businessName',
      fetchWithLogsSpy
    );
    await executeStepBillingData(PRODUCT_IDS.IO, 'PA', false, false, 'IPA', 'AGENCY X');
    await waitFor(() => screen.getByText(MANAGER_TITLE));

    await executeBack(BILLING_TITLE);
    await clickContinue();
    await executeStepAddManager(false);
    await waitFor(() => screen.getByText(ADMIN_TITLE));

    await executeBack(MANAGER_TITLE);
    await executeBack(BILLING_TITLE);
    // the search party step keeps the previously selected party
    await executeBack(SEARCH_PARTY_CONFIRM_TITLE);
    expect(document.getElementById('Parties')).toHaveValue('AGENCY X');
  });

  test('A7: GPU – manager → additional GPU info → billing data → institution type', async () => {
    renderComponent(PRODUCT_IDS.PAGOPA);
    await executeStepInstitutionType(PRODUCT_IDS.PAGOPA, 'GPU');
    await executeStepBillingData(
      PRODUCT_IDS.PAGOPA,
      'GPU',
      false,
      false,
      'NO_IPA',
      'Mocked GPU name',
      false
    );
    await waitFor(() => screen.getByText(ADDITIONAL_GPU_INFO_TITLE));

    await executeBack(BILLING_TITLE);
    await clickContinue();
    await executeStepAdditionalGpuInformations();
    await waitFor(() => screen.getByText(MANAGER_TITLE));

    await executeBack(ADDITIONAL_GPU_INFO_TITLE);
    await executeBack(BILLING_TITLE);
    await executeBack(INSTITUTION_TYPE_TITLE);
  });

  test('A8: GSP without IPA (NO_IPA flag on) – manager → additional info → billing data → contracts summary → search party', async () => {
    renderComponent(PRODUCT_IDS.PAGOPA);
    await executeStepInstitutionType(PRODUCT_IDS.PAGOPA, 'GSP');
    await executeStepSearchParty(
      PRODUCT_IDS.PAGOPA,
      'GSP',
      'AGENCY X',
      'businessName',
      fetchWithLogsSpy,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      false,
      true
    );
    await executeStepContractsSummary();
    await executeStepBillingData(PRODUCT_IDS.PAGOPA, 'GSP', false, false, 'NO_IPA', 'AGENCY X');
    await executeStepAdditionalInfo('NO_IPA');
    await waitFor(() => screen.getByText(MANAGER_TITLE));

    await executeBack(ADDITIONAL_INFO_TITLE);
    await executeBack(BILLING_TITLE);
    await executeBack(CONTRACTS_SUMMARY_TITLE);
    await executeBack(SEARCH_PARTY_TITLE);
  });

  test('A9: GSP without IPA (NO_IPA flag off) – search party skips to billing data through the onboarding data pass-through; back returns to search party', async () => {
    const originalNoIpa = ENV.GSP.NO_IPA;
    Object.assign(ENV.GSP, { NO_IPA: false });
    try {
      renderComponent(PRODUCT_IDS.PAGOPA);
      await executeStepInstitutionType(PRODUCT_IDS.PAGOPA, 'GSP');
      await executeStepSearchParty(
        PRODUCT_IDS.PAGOPA,
        'GSP',
        'AGENCY X',
        'businessName',
        fetchWithLogsSpy,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        false,
        true
      );

      await waitFor(() => screen.getByText(BILLING_TITLE));
      expect(screen.queryByText(CONTRACTS_SUMMARY_TITLE)).not.toBeInTheDocument();
      expect(document.getElementById('businessName')).toHaveValue('');

      await executeBack(SEARCH_PARTY_TITLE);
    } finally {
      Object.assign(ENV.GSP, { NO_IPA: originalNoIpa });
    }
  });

  test('A10: PT – admins → billing data → institution type', async () => {
    renderComponent(PRODUCT_IDS.PAGOPA);
    await executeStepInstitutionType(PRODUCT_IDS.PAGOPA, 'PT');
    await executeStepBillingData(PRODUCT_IDS.PAGOPA, 'PT', false, false, 'NO_IPA');
    await waitFor(() => screen.getByText(ADMIN_TITLE));

    await executeBack(BILLING_TITLE);
    await executeBack(INSTITUTION_TYPE_TITLE);
  });
});

describe('Applicant email step (logged user not among the users)', () => {
  test('A11: admins → applicant email → back to admins → forward again → submit with userRequester', async () => {
    renderComponent(PRODUCT_IDS.IO);
    await executeStepInstitutionType(PRODUCT_IDS.IO, 'PA');
    await executeStepSearchParty(
      PRODUCT_IDS.IO,
      'PA',
      'AGENCY X',
      'businessName',
      fetchWithLogsSpy
    );
    await executeStepBillingData(PRODUCT_IDS.IO, 'PA', false, false, 'IPA', 'AGENCY X');
    await executeStepAddManager(false);
    await executeStepAddAdmin(true, false, false, false, false, true);
    await waitFor(() => screen.getByText(APPLICANT_EMAIL_TITLE));

    await executeBack(ADMIN_TITLE);
    // the admin form keeps the data entered before going forward
    await clickContinue();

    await executeStepAddApplicantEmailForm();
    await verifySubmit(
      PRODUCT_IDS.IO,
      'PA',
      fetchWithLogsSpy,
      'IPA',
      false,
      false,
      'businessName',
      undefined,
      undefined,
      undefined,
      true
    );
  });

  test('A12: aggregator – admins → aggregates → applicant email → back to aggregates → submit with aggregates and userRequester', async () => {
    renderComponent(PRODUCT_IDS.IO);
    await executeStepInstitutionType(PRODUCT_IDS.IO, 'PA');
    await executeStepSearchParty(
      PRODUCT_IDS.IO,
      'PA',
      'AGENCY X',
      'businessName',
      fetchWithLogsSpy,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      false,
      false,
      true
    );
    await executeStepBillingData(PRODUCT_IDS.IO, 'PA', false, false, 'IPA', 'AGENCY X');
    await executeStepAddManager(false);
    await executeStepAddAdmin(true, false, true, false, false, true);

    await uploadAggregatesAndContinue();
    await waitFor(() => screen.getByText(APPLICANT_EMAIL_TITLE));
    // the loading started by the aggregates verification must not cover the applicant email form
    await waitFor(() =>
      expect(screen.queryByText('Stiamo verificando i tuoi dati')).not.toBeInTheDocument()
    );

    await executeBack(AGGREGATES_IO_TITLE);
    await uploadAggregatesAndContinue();

    await executeStepAddApplicantEmailForm();
    await verifySubmit(
      PRODUCT_IDS.IO,
      'PA',
      fetchWithLogsSpy,
      'IPA',
      false,
      false,
      'businessName',
      undefined,
      true,
      true,
      true
    );
  });
});

describe('Institution type change', () => {
  test('A14: billing data are kept when the same type outside the party-search list is selected again and reset when it changes', async () => {
    renderComponent(PRODUCT_IDS.PAGOPA);
    await executeStepInstitutionType(PRODUCT_IDS.PAGOPA, 'PSP');
    await executeStepBillingData(PRODUCT_IDS.PAGOPA, 'PSP', false, false, 'NO_IPA');
    await waitFor(() => screen.getByText(MANAGER_TITLE));

    await executeBack(BILLING_TITLE);
    await executeBack(INSTITUTION_TYPE_TITLE);

    await executeStepInstitutionType(PRODUCT_IDS.PAGOPA, 'PSP');
    await waitFor(() => screen.getByText(BILLING_TITLE));
    expect(document.getElementById('businessName')).not.toHaveValue('');

    await executeBack(INSTITUTION_TYPE_TITLE);

    await executeStepInstitutionType(PRODUCT_IDS.PAGOPA, 'PT');
    await waitFor(() => screen.getByText(BILLING_TITLE));
    expect(document.getElementById('businessName')).toHaveValue('');
  });
});
