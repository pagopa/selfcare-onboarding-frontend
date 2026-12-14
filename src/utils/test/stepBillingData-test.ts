import { fireEvent } from '@testing-library/react';
import { InstitutionType } from '../../../types';
import {
  isCedProduct,
  isContractingAuthority,
  isGlobalServiceProvider,
  isInteropProduct,
  isPagoPaProduct,
  isPaymentServiceProvider,
  isPrivateInstitution,
  isPrivateMerchantInstitution,
  isPublicAdministration,
  isPublicServiceCompany,
} from '../institutionTypeUtils';
import type { Search, Source } from './helpersFunction-test';
import {
  type BillingFieldIds,
  type BillingFormContext,
  clickTaxCodeEqualsVatNumberIfApplicable,
  fillCedPrivateScenario,
  fillInfocamereScenario,
  fillNoIpaScenario,
  fillPagoPaPrivateScenario,
  fillPrivateMerchantScenario,
  fillPspSpecificSection,
  fillRecipientCodeSection,
  fillVatNumberField,
  verifyPspFieldsAbsent,
} from './helpersFunction-test';
import {
  type BillingBodyCheckParams,
  expectedBillingBusinessName,
  expectedBillingCity,
  expectedBillingCounty,
  expectedBillingDigitalAddress,
  expectedBillingRegisteredOffice,
  expectedBillingTaxCode,
  expectedBillingZipCode,
} from './verifySubmitHelpers-test';

export const fillUserBillingDataForm = async (
  productId: string,
  businessNameInput: string,
  registeredOfficeInput: string,
  mailPECInput: string,
  zipCode: string,
  taxCodeInput: string,
  vatNumber: string,
  recipientCode: string,
  supportEmail?: string,
  rea?: string,
  city?: string,
  county?: string,
  country?: string,
  from: Source = 'IPA',
  institutionType?: string,
  isAoo?: boolean,
  isForeignInsurance: boolean = false,
  haveTaxCode: boolean = true,
  typeOfSearch?: Search
) => {
  const isPrivateMerchant = isPrivateMerchantInstitution(
    institutionType as InstitutionType,
    productId
  );

  const ids: BillingFieldIds = {
    businessName: businessNameInput,
    registeredOffice: registeredOfficeInput,
    mailPEC: mailPECInput,
    zipCode,
    taxCode: taxCodeInput,
    vatNumber,
    recipientCode,
    supportEmail,
    rea,
    city,
    county,
    country,
  };

  const ctx: BillingFormContext = {
    productId,
    from,
    institutionType,
    isAoo,
    isForeignInsurance,
    haveTaxCode,
    typeOfSearch,
  };

  const isFromInfocamere = from === 'INFOCAMERE' || from === 'PDND_INFOCAMERE';
  const isFromIpaOrInfocamere = from === 'IPA' || isFromInfocamere;

  // --- Fill fields based on source/product scenario ---
  if (!isFromIpaOrInfocamere && !isPrivateMerchant) {
    await fillNoIpaScenario(ids, ctx);
  } else if (
    isPrivateInstitution(institutionType as InstitutionType) &&
    isPagoPaProduct(productId)
  ) {
    await fillPagoPaPrivateScenario(ids, ctx);
  } else if (isPrivateMerchant) {
    await fillPrivateMerchantScenario(ids, ctx);
  } else if (isCedProduct(productId) && isPrivateInstitution(institutionType as InstitutionType)) {
    await fillCedPrivateScenario(ids, ctx);
  } else if (
    (isPublicServiceCompany(institutionType as InstitutionType) ||
      isPrivateInstitution(institutionType as InstitutionType)) &&
    isFromInfocamere
  ) {
    await fillInfocamereScenario(ids, ctx);
  }

  // --- Fill/verify shared fields ---
  clickTaxCodeEqualsVatNumberIfApplicable(isPrivateMerchant, isFromIpaOrInfocamere, productId);
  fillVatNumberField(vatNumber, isPrivateMerchant, from, isForeignInsurance);

  if (isPaymentServiceProvider(institutionType as InstitutionType) && !isPrivateMerchant) {
    await fillPspSpecificSection();
  } else {
    verifyPspFieldsAbsent();
  }

  fillRecipientCodeSection(
    recipientCode,
    supportEmail,
    productId,
    isPrivateMerchant,
    institutionType,
    isAoo
  );
};

const inputValue = (id: string) => (document.getElementById(id) as HTMLInputElement).value;

type BillingLocationExpectations = {
  zipCode: string;
  vatNumber: string;
  city: string;
  county: string;
};

const checkBillingLocationFields = (
  p: BillingBodyCheckParams,
  expected: BillingLocationExpectations
) => {
  if (p.isForeignInsurance) {
    expect(inputValue('city')).toBe('Valencia');
    expect(inputValue('country-select')).toBe('Spagna');
    return;
  }
  expect(inputValue('zipCode')).toBe(expectedBillingZipCode(p, expected.zipCode));
  if (!p.isPrivateMerchant) {
    expect(inputValue('vatNumber')).toBe(expected.vatNumber);
  }
  expect(inputValue('city-select')).toBe(expectedBillingCity(p, expected.city));
  expect(inputValue('county')).toBe(expectedBillingCounty(p, expected.county));
};

const checkBillingRecipientCode = (p: BillingBodyCheckParams, expectedRecipientCode: string) => {
  const institutionType = p.institutionType as InstitutionType;
  const hasRecipientCode =
    isPublicAdministration(institutionType) ||
    isGlobalServiceProvider(institutionType) ||
    isPaymentServiceProvider(institutionType);
  if (!p.isPrivateMerchant && hasRecipientCode) {
    expect(inputValue('recipientCode')).toBe(expectedRecipientCode);
  }
};

const checkBillingCompanyRegisterFields = (p: BillingBodyCheckParams, productId: string) => {
  const institutionType = p.institutionType as InstitutionType;
  if (p.isPrivateMerchant) {
    expect(inputValue('businessRegisterPlace')).toBe('01234567891');
  }
  if (
    isContractingAuthority(institutionType) ||
    (isPrivateInstitution(institutionType) && isInteropProduct(productId))
  ) {
    fireEvent.change(document.getElementById('businessRegisterPlace') as HTMLElement, {
      target: { value: '01234567891' },
    });
    expect(inputValue('rea')).toBe('MO-123456');
    fireEvent.change(document.getElementById('shareCapital') as HTMLElement, {
      target: { value: '€ 332.323' },
    });
  }
};

export const checkCorrectBodyBillingData = (
  institutionType: string,
  productId: string,
  expectedBusinessName: string = '',
  expectedRegisteredOfficeInput: string = '',
  expectedMailPEC: string = '',
  expectedZipCode: string = '',
  expectedTaxCode: string = '',
  expectedVatNumber: string = '',
  expectedRecipientCode: string = '',
  expectedCity: string = '',
  expectedCounty: string = '',
  isForeignInsurance?: boolean,
  haveTaxCode?: boolean
) => {
  const p: BillingBodyCheckParams = {
    institutionType,
    isPrivateMerchant: isPrivateMerchantInstitution(institutionType as InstitutionType, productId),
    haveTaxCode,
    isForeignInsurance,
  };

  expect(inputValue('businessName')).toBe(expectedBillingBusinessName(p, expectedBusinessName));
  expect(inputValue('digitalAddress')).toBe(expectedBillingDigitalAddress(p, expectedMailPEC));
  if (haveTaxCode) {
    expect(inputValue('taxCode')).toBe(expectedBillingTaxCode(p, expectedTaxCode));
  }
  checkBillingLocationFields(p, {
    zipCode: expectedZipCode,
    vatNumber: expectedVatNumber,
    city: expectedCity,
    county: expectedCounty,
  });
  checkBillingRecipientCode(p, expectedRecipientCode);
  checkBillingCompanyRegisterFields(p, productId);
  expect(inputValue('registeredOffice')).toBe(
    expectedBillingRegisteredOffice(p, expectedRegisteredOfficeInput)
  );
};
