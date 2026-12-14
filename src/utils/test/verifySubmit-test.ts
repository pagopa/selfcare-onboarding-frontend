import { MockInstance } from 'vitest';
import { InstitutionType } from '../../../types';
import { mockedGeoTaxonomy } from '../../lib/__mocks__/geographic-taxonomies';
import { nationalValue } from '../../model/GeographicTaxonomies';
import { canInvoice, PRODUCT_IDS } from '../constants';
import { ENV } from '../env';
import {
  isIdpayMerchantProduct,
  isIoProduct,
  isPrivateMerchantInstitution,
  isPrivateOrPersonInstitution,
  isPublicAdministration,
} from '../institutionTypeUtils';
import {
  type BillingResolverParams,
  resolveBusinessName,
  resolveDigitalAddress,
  resolveLegalForm,
  resolveRecipientCode,
  resolveRegisteredOffice,
  resolveTaxCode,
  resolveTaxCodeInvoicing,
  resolveVatNumber,
  resolveZipCode,
} from './billingDataResolvers-test';
import type { Search, Source } from './helpersFunction-test';
import {
  resolveAdditionalInformations,
  resolveAssistanceContacts,
  resolveCompanyInformations,
  resolveGpuData,
  resolveInstitutionLocationData,
  resolveOrigin,
  resolveOriginId,
  resolvePspData,
  resolveSubmitUsers,
  resolveSubunitCode,
  resolveSubunitType,
  resolveVerifyTaxCode,
} from './verifySubmitHelpers-test';

export const billingData2billingDataRequest = (
  institutionType: string,
  SfeAvailable?: boolean,
  from: Source = 'IPA',
  errorOnSubmit?: boolean,
  typeOfSearch: Search = 'businessName',
  isForeignInsurance?: boolean,
  haveTaxCode?: boolean,
  productId?: string
) => {
  const isPrivateMerchant =
    isPrivateOrPersonInstitution(institutionType as InstitutionType) &&
    isIdpayMerchantProduct(productId);

  const p: BillingResolverParams = {
    errorOnSubmit,
    isPrivateMerchant,
    typeOfSearch,
    from,
    haveTaxCode: haveTaxCode ?? true,
    isForeignInsurance: isForeignInsurance ?? false,
    institutionType,
    productId,
    SfeAvailable,
  };

  return {
    businessName: resolveBusinessName(p),
    registeredOffice: resolveRegisteredOffice(p),
    digitalAddress: resolveDigitalAddress(p),
    zipCode: resolveZipCode(p),
    taxCode: resolveTaxCode(p),
    vatNumber: resolveVatNumber(p),
    taxCodeInvoicing: resolveTaxCodeInvoicing(p),
    recipientCode: resolveRecipientCode(p),
    legalForm: resolveLegalForm(p),
  };
};

export type VerifySubmitParams = {
  productId: string;
  institutionType: string;
  from?: Source;
  uo: boolean;
  errorOnSubmit: boolean;
  typeOfSearch: Search;
  isForeignInsurance?: boolean;
  haveTaxCode: boolean;
  isAggregator?: boolean;
  isAddApplicantEmail?: boolean;
};

const isSfeAvailable = (uo: boolean, institutionType: string, productId: string): boolean =>
  (uo || isPublicAdministration(institutionType as InstitutionType)) &&
  canInvoice(institutionType, productId) &&
  !isIoProduct(productId);

const buildExpectedSubmitParties = (v: VerifySubmitParams) => {
  const isPrivateMerchant = isPrivateMerchantInstitution(
    v.institutionType as InstitutionType,
    v.productId
  );
  const resolvedFrom = v.from ?? 'IPA';
  const isForeignInsurance = v.isForeignInsurance ?? false;
  const p: BillingResolverParams = {
    errorOnSubmit: v.errorOnSubmit,
    isPrivateMerchant,
    typeOfSearch: v.typeOfSearch,
    from: resolvedFrom,
    haveTaxCode: v.haveTaxCode,
    isForeignInsurance,
    institutionType: v.institutionType,
    productId: v.productId,
  };
  return {
    origin: resolveOrigin(v.from, v.institutionType, v.productId),
    originId: resolveOriginId(
      resolvedFrom,
      v.institutionType,
      v.productId,
      v.typeOfSearch,
      isPrivateMerchant,
      v.errorOnSubmit,
      v.haveTaxCode,
      isForeignInsurance
    ),
    istatCode: v.from !== 'IPA' ? mockedGeoTaxonomy[1].istat_code : undefined,
    taxCode: resolveVerifyTaxCode(p),
    companyInformations: resolveCompanyInformations({
      from: resolvedFrom,
      institutionType: v.institutionType,
      productId: v.productId,
      isPrivateMerchant,
      typeOfSearch: v.typeOfSearch,
    }),
    institutionLocationData: resolveInstitutionLocationData({
      from: resolvedFrom,
      institutionType: v.institutionType,
      productId: v.productId,
      isForeignInsurance: v.isForeignInsurance,
    }),
  };
};

/** Expected arguments of the last ONBOARDING_POST_LEGALS call made through fetchWithLogs. */
export const buildExpectedPostLegalsCall = (v: VerifySubmitParams) => [
  { endpoint: 'ONBOARDING_POST_LEGALS' },
  {
    method: 'POST',
    data: {
      billingData: billingData2billingDataRequest(
        v.institutionType,
        isSfeAvailable(v.uo, v.institutionType, v.productId),
        v.from,
        v.errorOnSubmit,
        v.typeOfSearch,
        v.isForeignInsurance,
        v.haveTaxCode,
        v.productId
      ),
      institutionType: v.institutionType,
      productId: v.productId,
      ...buildExpectedSubmitParties(v),
      additionalInformations: resolveAdditionalInformations(v.from, v.institutionType, v.productId),
      gpuData: resolveGpuData(v.institutionType, v.productId),
      pspData: resolvePspData(v.institutionType),
      users: resolveSubmitUsers(v.institutionType, v.productId, v.isAddApplicantEmail),
      pricingPlan: 'FA',
      geographicTaxonomies: ENV.GEOTAXONOMY.SHOW_GEOTAXONOMY
        ? [{ code: nationalValue, desc: 'ITALIA' }]
        : [],
      assistanceContacts: resolveAssistanceContacts(
        v.from,
        v.institutionType,
        v.productId,
        v.typeOfSearch
      ),
      subunitType: resolveSubunitType(v.typeOfSearch),
      subunitCode: resolveSubunitCode(v.typeOfSearch),
      isAggregator: v.isAggregator,
      aggregates: v.isAggregator ? [] : undefined,
      userRequester: v.isAddApplicantEmail
        ? { name: 'Mattia', surname: 'Sisti', email: 'a@a.aa' }
        : undefined,
    },
  },
  expect.any(Function),
];

export const verifySubmit = async (
  productId: string = PRODUCT_IDS.IO,
  institutionType: string,
  fetchWithLogsSpy: MockInstance,
  from?: Source,
  uo: boolean = false,
  errorOnSubmit: boolean = false,
  typeOfSearch: Search = 'businessName',
  isForeignInsurance?: boolean | undefined,
  haveTaxCode: boolean = true,
  isAggregator?: boolean,
  isAddApplicantEmail?: boolean
) => {
  // eslint-disable-next-line functional/immutable-data
  const lastCall = fetchWithLogsSpy.mock.calls.pop();
  expect(lastCall).toEqual(
    buildExpectedPostLegalsCall({
      productId,
      institutionType,
      from,
      uo,
      errorOnSubmit,
      typeOfSearch,
      isForeignInsurance,
      haveTaxCode,
      isAggregator,
      isAddApplicantEmail,
    })
  );
};
