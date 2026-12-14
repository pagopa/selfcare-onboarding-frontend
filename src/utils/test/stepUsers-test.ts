import { fireEvent, screen, waitFor } from '@testing-library/react';
import { MockInstance } from 'vitest';
import { isCedProduct, isIdpayMerchantProduct } from '../institutionTypeUtils';

export const checkCertifiedUserValidation = async (
  prefix: string,
  addUserFlow: boolean,
  onlyAdmin: boolean,
  productId?: string
) => {
  await fillUserForm(
    prefix,
    'FRRMRA80A01F205X',
    'b@c.BB',
    addUserFlow,
    onlyAdmin,
    undefined,
    undefined,
    productId
  );
  await waitFor(() => screen.getByText('Nome non corretto o diverso dal Codice Fiscale'));
  screen.getByText('Cognome non corretto o diverso dal Codice Fiscale');
};

export const fillTextFieldAndCheckButton = async (prefix: string, field: string, value: string) => {
  await waitFor(() => {
    const input = screen.getByTestId(`${prefix}-${field}`) as HTMLInputElement;
    fireEvent.change(input, { target: { value } });
  });
};

const checkAlreadyExistentValues = async (
  prefix: string,
  existentTaxCode: string | undefined,
  expectedDuplicateTaxCodeMessages: number | undefined,
  existentEmail: string | undefined,
  expectedDuplicateEmailMessages: number | undefined,
  productId?: string,
  addUserFlow?: boolean
) => {
  const shouldSkipDuplicateCheck = isIdpayMerchantProduct(productId) || addUserFlow;

  if (existentTaxCode) {
    await fillTextFieldAndCheckButton(prefix, 'name', 'NAME');
    await fillTextFieldAndCheckButton(prefix, 'surname', 'SURNAME');
    await fillTextFieldAndCheckButton(prefix, 'taxCode', existentTaxCode);

    if (!shouldSkipDuplicateCheck) {
      const duplicateTaxCodeErrors = screen.queryAllByText(
        'Il codice fiscale inserito è già presente'
      );
      expect(duplicateTaxCodeErrors.length).toBe(expectedDuplicateTaxCodeMessages);
    } else {
      const duplicateTaxCodeErrors = screen.queryAllByText(
        'Il codice fiscale inserito è già presente'
      );
      expect(duplicateTaxCodeErrors.length).toBe(0);
    }
  }
  await fillTextFieldAndCheckButton(prefix, 'taxCode', '');

  if (existentEmail) {
    await fillTextFieldAndCheckButton(prefix, 'email', existentEmail);

    if (!shouldSkipDuplicateCheck) {
      const duplicateEmailErrors = screen.queryAllByText(
        "L'indirizzo email inserito è già presente"
      );
      expect(duplicateEmailErrors.length).toBe(expectedDuplicateEmailMessages);
    } else {
      // Per IDPAY_MERCHANT, verifica che NON ci siano errori di duplicato
      const duplicateEmailErrors = screen.queryAllByText(
        "L'indirizzo email inserito è già presente"
      );
      expect(duplicateEmailErrors.length).toBe(0);
    }
  }
  await fillTextFieldAndCheckButton(prefix, 'email', '');
  await fillTextFieldAndCheckButton(prefix, 'name', '');
  await fillTextFieldAndCheckButton(prefix, 'surname', '');
};

export const fillUserForm = async (
  prefix: string,
  taxCode: string,
  email: string,
  addUserFlow: boolean,
  onlyAdmin: boolean,
  name?: string,
  surname?: string,
  productId?: string
) => {
  if (prefix === 'delegate-initial' && !addUserFlow && !onlyAdmin) {
    await checkAlreadyExistentValues(
      'delegate-initial',
      'SRNNMA80A01A794F',
      1,
      'b@b.BB',
      1,
      productId,
      addUserFlow
    );
  }

  await fillTextFieldAndCheckButton(prefix, 'name', name ? name : 'NAME');
  await fillTextFieldAndCheckButton(prefix, 'surname', surname ? surname : 'SURNAME');
  await fillTextFieldAndCheckButton(prefix, 'taxCode', taxCode);
  await fillTextFieldAndCheckButton(prefix, 'email', email);

  await fillTextFieldAndCheckButton(prefix, 'taxCode', '');
  await fillTextFieldAndCheckButton(prefix, 'taxCode', 'INVALIDTAXCODE');
  expect(document.getElementById(`${prefix}-taxCode-helper-text`)).toBeInTheDocument();
  await fillTextFieldAndCheckButton(prefix, 'taxCode', '');
  await fillTextFieldAndCheckButton(prefix, 'taxCode', taxCode);

  await fillTextFieldAndCheckButton(prefix, 'email', '');
  await fillTextFieldAndCheckButton(prefix, 'email', 'INVALIDEMAIL');
  expect(document.getElementById(`${prefix}-email-helper-text`)).toBeInTheDocument();
  await fillTextFieldAndCheckButton(prefix, 'email', '');
  await fillTextFieldAndCheckButton(prefix, 'email', 'user@pec.it');
  expect(document.getElementById(`${prefix}-email-helper-text`)).toBeInTheDocument();
  await fillTextFieldAndCheckButton(prefix, 'email', '');
  await fillTextFieldAndCheckButton(prefix, 'email', email);
};

export const executeStepAddManager = async (
  addUserFlow: boolean,
  isPremium?: boolean,
  expectedSuccessfulSubmit?: boolean,
  fetchWithLogsSpy?: MockInstance,
  productId?: string
) => {
  console.log('Testing step add manager..');

  await waitFor(() => screen.getByText('Indica il Legale Rappresentante'));

  screen.getByText('Più informazioni sui ruoli');

  const continueButton = screen.getByLabelText('Continua');
  expect(continueButton).toBeDisabled();

  if (isCedProduct(productId)) {
    await checkLoggedUserAsAdminCheckbox(continueButton, null, 'manager', true);

    expect(continueButton).toBeEnabled();
    fireEvent.click(continueButton);
  } else {
    await checkCertifiedUserValidation('manager-initial', addUserFlow, false, productId);

    await fillUserForm(
      'manager-initial',
      'SRNNMA80A01A794F',
      'b@b.BB',
      addUserFlow,
      false,
      undefined,
      undefined,
      productId
    );

    fireEvent.click(continueButton);

    if (isPremium) {
      await waitFor(() => screen.getByText('Confermi la richiesta di invio?'));
      const confirmButton = screen.getByRole('button', { name: 'Conferma' });
      if (!expectedSuccessfulSubmit && fetchWithLogsSpy) {
        fetchWithLogsSpy.mockRejectedValue(() => Promise.reject({ status: 500 }));
      }

      await waitFor(() => fireEvent.click(confirmButton));

      await waitFor(() =>
        screen.getByText(
          expectedSuccessfulSubmit
            ? 'La richiesta di adesione è stata inviata con successo'
            : 'Qualcosa è andato storto'
        )
      );
    }
  }
};

const clickAdminCheckBoxAndTestValues = (
  confirmButton: HTMLElement,
  addDelegateButton: HTMLElement | null,
  prefix: string,
  expectedName: string = '',
  expectedSurname: string = '',
  expectedTaxCode: string = ''
) => {
  fireEvent.click(document.querySelector("input[type='checkbox']") as HTMLElement);
  expect((document.getElementById(`${prefix}-initial-name`) as HTMLInputElement).value).toBe(
    expectedName
  );
  expect((document.getElementById(`${prefix}-initial-surname`) as HTMLInputElement).value).toBe(
    expectedSurname
  );
  expect((document.getElementById(`${prefix}-initial-taxCode`) as HTMLInputElement).value).toBe(
    expectedTaxCode
  );
  expect((document.getElementById(`${prefix}-initial-email`) as HTMLInputElement).value).toBe('');
  expect(confirmButton).toBeDisabled();
  if (addDelegateButton) {
    expect(addDelegateButton).toBeDisabled();
  }
};

const checkBackForwardNavigation = async (previousStepTitle: string, actualStepTitle: string) => {
  const goBackButton = screen.getByRole('button', {
    name: 'Indietro',
  });
  expect(goBackButton).toBeEnabled();
  fireEvent.click(goBackButton);

  await waitFor(() => screen.getByText(previousStepTitle));

  const goForwardButton = screen.getByRole('button', {
    name: 'Continua',
  });
  await waitFor(() => expect(goForwardButton).toBeEnabled());
  fireEvent.click(goForwardButton);

  await waitFor(() => screen.getByText(actualStepTitle));
};

const checkLoggedUserAsAdminCheckbox = async (
  confirmButton: HTMLElement,
  addDelegateButton: HTMLElement | null,
  prefix: string,
  keepChecked: boolean = false
) => {
  clickAdminCheckBoxAndTestValues(
    confirmButton,
    addDelegateButton,
    prefix,
    'Mattia',
    'Sisti',
    'SSTMTT76C23F205T'
  );

  await fillTextFieldAndCheckButton(`${prefix}-initial`, 'email', 'a@a.aa');
  if (addDelegateButton) {
    expect(addDelegateButton).toBeEnabled();
  }

  if (!keepChecked) {
    clickAdminCheckBoxAndTestValues(confirmButton, addDelegateButton, prefix);
  }
};

export const executeStepAddAdmin = async (
  expectedSuccessfulSubmit: boolean,
  isTechPartner: boolean = false,
  isAggregator: boolean = false,
  addUserFlow: boolean,
  onlyAdmin: boolean,
  isAddApplicantEmail: boolean,
  productId?: string,
  // GSP non-IPA: the confirmation modal and the outcome page are replaced by the
  // required documents upload flow.
  isRequiredDocumentsFlow: boolean = false
) => {
  console.log('Testing step add admin..');
  console.log('ADD USER FLOW', addUserFlow);

  await waitFor(() => screen.getByText("Indica l'Amministratore"));

  screen.getByText('Più informazioni sui ruoli');

  const prevStep = isTechPartner ? 'Inserisci i dati dell’ente' : 'Indica il Legale Rappresentante';

  await checkBackForwardNavigation(prevStep, "Indica l'Amministratore");

  // eslint-disable-next-line functional/no-let
  let addDelegateButton: HTMLElement | null = null;
  if (!addUserFlow) {
    addDelegateButton = screen.getByRole('button', {
      name: 'Aggiungi un altro Amministratore',
    });
    expect(addDelegateButton).toBeDisabled();
  }
  const continueButton = screen.getByLabelText('Continua');

  // Keep checkbox checked when isAddApplicantEmail=false (logged user must be in users to skip ApplicantEmail step)
  const shouldKeepChecked = !isAddApplicantEmail;
  await checkLoggedUserAsAdminCheckbox(
    continueButton,
    addDelegateButton,
    'delegate',
    shouldKeepChecked
  );

  // Fill other delegate data when NOT keeping checkbox checked
  if (!shouldKeepChecked) {
    await checkCertifiedUserValidation('delegate-initial', addUserFlow, onlyAdmin, productId);

    await fillUserForm(
      'delegate-initial',
      'RSSLCU80A01F205N',
      'a@a.AA',
      addUserFlow,
      onlyAdmin,
      'LUCA',
      'ROSSI',
      productId
    );
  }

  expect(continueButton).toBeEnabled();
  if (!addUserFlow) {
    expect(addDelegateButton).toBeEnabled();
  }

  fireEvent.click(continueButton);

  if (!isAddApplicantEmail) {
    if (!isTechPartner && !isAggregator && !isRequiredDocumentsFlow) {
      await waitFor(() => screen.getByText('Confermi la richiesta di invio?'));
      const confirmButton = screen.getByRole('button', { name: 'Conferma' });
      await waitFor(() => fireEvent.click(confirmButton));

      await waitFor(() => fireEvent.click(confirmButton));
    }

    if (!isAggregator && !isRequiredDocumentsFlow) {
      await waitFor(() =>
        screen.getByText(
          isTechPartner && expectedSuccessfulSubmit
            ? 'Richiesta di registrazione inviata'
            : expectedSuccessfulSubmit
              ? addUserFlow
                ? 'Hai inviato la richiesta'
                : 'Richiesta di adesione inviata'
              : 'Qualcosa è andato storto.'
        )
      );
    }
  }
};

export const executeStepAddApplicantEmailForm = async () => {
  await waitFor(() => screen.getByText('Indica la tua email'));

  const name = screen.getByTestId('name-applicant-test') as HTMLInputElement;
  const surname = screen.getByTestId('surname-applicant-test') as HTMLInputElement;
  const email = screen.getByTestId('email-applicant-test') as HTMLInputElement;

  await waitFor(() => {
    expect(name.value).toBe('Mattia');
    expect(surname.value).toBe('Sisti');
  });

  fireEvent.change(email, { target: { value: 'INVALIDEMAIL' } });

  expect(document.getElementById('email-applicant-helper-text')).toBeInTheDocument();
  fireEvent.change(email, { target: { value: 'user@pec.it' } });

  expect(document.getElementById('email-applicant-helper-text')).toBeInTheDocument();
  fireEvent.change(email, { target: { value: 'a@a.aa' } });

  const continueButton = screen.getByLabelText('Continua');
  fireEvent.click(continueButton);

  await waitFor(() => screen.getByText('Confermi la richiesta di invio?'));
  const confirmButton = screen.getByRole('button', { name: 'Conferma' });
  await waitFor(() => fireEvent.click(confirmButton));

  await waitFor(() => fireEvent.click(confirmButton));
};

export const searchUserFormFromRemoveBtn = (removeButton: HTMLElement): HTMLElement | null => {
  if (!removeButton) {
    return null;
  } else {
    const parent = removeButton.parentElement as HTMLElement;
    if (parent.getAttribute('role') === 'group') {
      return parent;
    } else {
      return searchUserFormFromRemoveBtn(parent);
    }
  }
};
