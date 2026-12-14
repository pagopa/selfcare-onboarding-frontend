import { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';
import type { ApiEndpointKey, Endpoint, UserOnCreate } from '../../../types';
import type { BillingDataDto } from '../../model/BillingData';
import config from '../../utils/config.json';
import { addUserFlowProducts } from '../../utils/constants';
import { mockedPdndVisuraInfomacere, mockedRequiredDocuments } from './documents';
import { mockPartyRegistry } from './party-registry';
import {
  mockedANACParties,
  mockedBaseParties,
  mockedBasePspParties,
  mockedInsuranceResource,
  mockedParties,
  mockedPartiesFromInfoCamere,
  mockedStationResource,
} from './parties';
import {
  mockedAoos,
  mockedGeoTaxonomy,
  mockedGeotaxonomies,
  mockedUos,
} from './geographic-taxonomies';
import {
  mockedOnboardedParties,
  mockedOnboardingData,
  mockedPspInstitutionsSearch,
  mockedPspOnboardingData,
} from './onboarding';
import { mockedOnboardingRequestData, mockRecipientCodeValidation } from './onboarding-requests';
import { mockInstitutionTypeByProductId, mockedProducts } from './products';

const mockedResponseError = {
  detail: 'Request took too long to complete.',
  status: 503,
  title: 'Service Unavailable',
};

const noContent: Promise<AxiosResponse> = new Promise((resolve) =>
  resolve({
    status: 204,
    statusText: 'No Content',
  } as AxiosResponse)
);

const notFoundError: Promise<AxiosError> = new Promise((resolve) =>
  resolve({
    isAxiosError: true,
    response: { data: '', status: 404, statusText: 'Not Found' },
  } as AxiosError)
);

const notAllowedError: Promise<AxiosError> = new Promise((resolve) =>
  resolve({
    isAxiosError: true,
    response: { data: '', status: 403, statusText: 'Not Found' },
  } as AxiosError)
);

const genericError: Promise<AxiosError> = new Promise((resolve) =>
  resolve({
    isAxiosError: true,
    response: { data: mockedResponseError, status: 503, statusText: '503' },
  } as AxiosError)
);

const badRequestError: Promise<AxiosError> = new Promise((resolve) =>
  resolve({
    isAxiosError: true,
    response: { data: '', status: 400, statusText: '400' },
  } as AxiosError)
);

const conflictError: Promise<AxiosError> = new Promise((resolve) =>
  resolve({
    isAxiosError: true,
    response: { data: '', status: 409, statusText: '409' },
  } as AxiosError)
);

const buildOnboardingUserValidation409 = (
  isNameConflict: boolean,
  isSurnameConflict: boolean
): Promise<AxiosError> =>
  new Promise((resolve) =>
    resolve({
      isAxiosError: true,
      response: {
        data: {
          detail: 'there are values that do not match with the certified data',
          instance: '/users/validate',
          invalidParams: [
            isNameConflict
              ? { name: 'name', reason: 'the value does not match with the certified data' }
              : undefined,
            isSurnameConflict
              ? { name: 'surname', reason: 'the value does not match with the certified data' }
              : undefined,
          ].filter((x) => x),
          status: 409,
          title: 'Conflict',
        },
        status: 409,
        statusText: '409',
      },
    } as AxiosError)
  );

type MockRequest = {
  endpointParams: NonNullable<Endpoint['endpointParams']>;
  params: AxiosRequestConfig['params'];
  data: AxiosRequestConfig['data'];
};

type MockResult = Promise<AxiosResponse | AxiosError>;

// Returning undefined means "not mocked": mockFetch then throws.
type MockHandler = (request: MockRequest) => MockResult | undefined;

type UserValidationBody = Partial<Pick<UserOnCreate, 'taxCode' | 'name' | 'surname'>>;

type LegalsBody = { billingData: BillingDataDto; users: Array<UserOnCreate> };

type NewUserBody = { productId?: string };

const CERTIFIED_TAX_CODES = ['CRTCTF90B12C123K', 'CRTCTF91B12C123K', 'CRTCTF92B12C123K'];

const ok = (data: unknown, status = 200, statusText = String(status)): Promise<AxiosResponse> =>
  Promise.resolve({ data, status, statusText } as AxiosResponse);

const verifyOnboarding: MockHandler = ({ params }) => {
  switch (params.taxCode) {
    case '99999999999':
    case 'externalId4':
      return genericError;
    case '44444444444':
      return notAllowedError;
    case 'onboarded_externalId':
    case '22222222222':
      return noContent;
    case '33333333333':
    case 'externalId3': // Use case for test not base adhesion
      return notFoundError;
    // Use case for test already subscribed premium
    case 'externalId2':
      return params.productId === 'prod-io' || params.productId === 'prod-io-premium'
        ? noContent
        : notFoundError;
    default:
      // Use case for test already onboarded AOO and UO
      return params.subunitCode === 'A356E01' || params.subunitCode === 'BRE23D'
        ? noContent
        : notFoundError;
  }
};

const pspOnboardingDataIndex = new Map([
  ['886755', 0],
  ['54557', 1],
]);

const onboardingDataIndex = new Map([
  ['43446', 0],
  ['23231', 2],
  ['5454679', 1],
]);

const getOnboardingData: MockHandler = ({ params }) => {
  const pspIndex = pspOnboardingDataIndex.get(params.institutionId);
  if (params.productId === 'prod-pagopa' && pspIndex !== undefined) {
    return ok(mockedPspOnboardingData[pspIndex]);
  }
  if (params.institutionId === '775644') {
    return genericError;
  }
  if (params.institutionId === '31415') {
    // Onboarding data without institutionType: the premium flow must fall back to the
    // type carried by the selected party instead of submitting without it.
    return ok({
      ...mockedOnboardingData[0],
      institution: { ...mockedOnboardingData[0].institution, institutionType: undefined },
    });
  }
  return ok(mockedOnboardingData[onboardingDataIndex.get(params.institutionId) ?? 3]);
};

const validateUser: MockHandler = ({ data }) => {
  const user = data as UserValidationBody | undefined;
  const isNameConflict = user?.name !== 'CERTIFIED_NAME';
  const isSurnameConflict = user?.surname !== 'CERTIFIED_SURNAME';
  if (
    CERTIFIED_TAX_CODES.indexOf(user?.taxCode as string) > -1 &&
    (isNameConflict || isSurnameConflict)
  ) {
    return buildOnboardingUserValidation409(isNameConflict, isSurnameConflict);
  }
  return user?.taxCode === 'CRTCTF93B12C124K' ? genericError : ok('');
};

const postLegals: MockHandler = ({ data }) => {
  const { billingData, users } = data as LegalsBody;
  switch (billingData.taxCode) {
    case '44444444444':
      return notAllowedError;
    case '11111111111':
    case '33445673211':
      return genericError;
    default: {
      const certifiedUser = users.find((u) => u.taxCode === 'XXXXXX00A00X000X');
      return certifiedUser &&
        (certifiedUser.name !== 'CERTIFIED_NAME' || certifiedUser.surname !== 'CERTIFIED_SURNAME')
        ? conflictError
        : ok('', 201, 'Created');
    }
  }
};

const completeRegistration: MockHandler = ({ endpointParams }) => {
  switch (endpointParams.token) {
    case 'error':
      return badRequestError;
    case 'pendingRequest':
      return noContent;
    default:
      return undefined;
  }
};

const onboardingRequestDataIndex = new Map([
  ['expired', 3],
  ['alreadyApproved', 0],
  ['alreadyRejected', 1],
  ['pendingRequest', 2],
  ['error', 2],
]);

const validateToken: MockHandler = ({ endpointParams }) => {
  const index = onboardingRequestDataIndex.get(endpointParams.onboardingId);
  if (index !== undefined) {
    return ok(mockedOnboardingRequestData[index]);
  }
  switch (endpointParams.onboardingId) {
    case 'genericError':
      return genericError;
    case 'notAllowed':
      return notAllowedError;
    default:
      return notFoundError;
  }
};

const mockHandlers: Partial<Record<ApiEndpointKey, MockHandler>> = {
  CONFIG_JSON_CDN_URL: () => ok(config),
  ONBOARDING_GET_SEARCH_PARTIES: () => ok(mockPartyRegistry),
  ONBOARDING_GET_GEOTAXONOMY: () => ok(mockedGeoTaxonomy),
  ONBOARDING_GET_PREVIOUS_GEOTAXONOMIES: () => ok(mockedGeoTaxonomy),
  ONBOARDING_GET_LOCATION_BY_ISTAT_CODE: ({ endpointParams }) =>
    ok(mockedGeotaxonomies.find((l) => endpointParams.geoTaxId === l.istat_code)),
  ONBOARDING_GET_PARTY_FROM_CF: ({ endpointParams }) =>
    endpointParams.id === '00112233445'
      ? notFoundError
      : ok(mockedParties.find((p) => p.taxCode === endpointParams.id)),
  ONBOARDING_GET_PARTY_BY_CF_FROM_INFOCAMERE: ({ endpointParams }) =>
    ok(mockedPartiesFromInfoCamere.find((p) => p.businessTaxId === endpointParams.id)),
  ONBOARDING_RECIPIENT_CODE_VALIDATION: ({ params }) => {
    const accepted = mockRecipientCodeValidation.filter((r) => r.code === params.recipientCode);
    return accepted.length > 0 ? ok(accepted[0]?.value) : notFoundError;
  },
  ONBOARDING_GET_AOO_CODE_INFO: ({ endpointParams }) =>
    ok(mockedAoos.find((ao) => ao.codiceUniAoo === endpointParams.codiceUniAoo)),
  ONBOARDING_GET_UO_CODE_INFO: ({ endpointParams }) =>
    ok(mockedUos.find((uo) => uo.codiceUniUo === endpointParams.codiceUniUo)),
  ONBOARDING_GET_UO_LIST: ({ params }) => {
    const retrievedUos = mockedUos.filter((uo) => uo.codiceFiscaleSfe === params.taxCodeInvoicing);
    return ok({ items: retrievedUos, count: retrievedUos.length });
  },
  VERIFY_ONBOARDING: verifyOnboarding,
  ONBOARDING_GET_SA_PARTIES_NAME: () => ok(mockedStationResource),
  ONBOARDING_GET_SA_PARTY_FROM_FC: ({ endpointParams }) =>
    ok(mockedANACParties.find((p) => p.taxCode === endpointParams.taxId)),
  ONBOARDING_GET_INSURANCE_COMPANIES_FROM_BUSINESSNAME: () => ok(mockedInsuranceResource),
  ONBOARDING_GET_INSURANCE_COMPANIES_FROM_IVASSCODE: ({ endpointParams }) =>
    ok(mockedInsuranceResource.items.find((i) => i.originId === endpointParams.taxId)),
  ONBOARDING_GET_ONBOARDING_DATA: getOnboardingData,
  ONBOARDING_VERIFY_PRODUCT: ({ endpointParams }) => {
    const selectedProduct = mockedProducts.find((p) => p.id === endpointParams.productId);
    return selectedProduct ? ok(selectedProduct) : notFoundError;
  },
  ONBOARDING_USER_VALIDATION: validateUser,
  ONBOARDING_POST_LEGALS: postLegals,
  ONBOARDING_NEW_USER: ({ data }) =>
    (data as NewUserBody).productId === 'prod-io' ? badRequestError : ok({}),
  ONBOARDING_GET_PARTY: ({ endpointParams }) => {
    const fetched = mockPartyRegistry.items.find(
      (p) => p.id === endpointParams.externalInstitutionId
    );
    return fetched ? ok(fetched) : notFoundError;
  },
  ONBOARDING_COMPLETE_REGISTRATION: completeRegistration,
  USER_COMPLETE_REGISTRATION: completeRegistration,
  ONBOARDING_GET_USER_PARTIES: ({ params }) =>
    mockedBaseParties.length === 0 || mockedBasePspParties.length === 0
      ? notFoundError
      : ok(params.productId === 'prod-dashboard-psp' ? mockedBasePspParties : mockedBaseParties),
  ONBOARDING_TOKEN_VALIDATION: validateToken,
  ONBOARDING_GET_INSTITUTIONS: ({ params }) =>
    ok(
      params.subunitCode
        ? mockedOnboardedParties.find((p) => p.subunitCode === params.subunitCode)
        : mockedOnboardedParties.find((p) => p.taxCode === params.taxCode)
    ),
  ONBOARDING_GET_PRODUCTS: () => ok(mockedProducts),
  ONBOARDING_GET_ALLOWED_ADD_USER_PRODUCTS: () =>
    ok(mockedProducts.filter((p) => addUserFlowProducts(p.id))),
  ONBOARDING_CHECK_MANAGER: () => ok({ result: true }),
  ONBOARDING_SEARCH_USER: () => ok({ id: '71d1fc35-debf-4763-879e-19329e77ca83' }),
  ONBOARDING_SEARCH_INSTITUTIONS: ({ params }) =>
    ok({
      institutions: (mockedPspInstitutionsSearch.institutions ?? []).filter(
        (i) => i.taxCode === params.taxCode
      ),
    }),
  ONBOARDING_VERIFY_AGGREGATES: () =>
    ok({
      aggregates: [],
      errors: mockPartyRegistry.items[0].taxCode === '00000000000' ? [] : ['error'],
    }),
  ONBOARDING_GET_VISURA_INFOCAMERE_BY_CF: ({ endpointParams }) =>
    ok(mockedPdndVisuraInfomacere.find((p) => p.businessTaxId === endpointParams.id)),
  ONBOARDING_GET_VISURA_INFOCAMERE_BY_REA: ({ params }) =>
    ok(mockedPdndVisuraInfomacere.find((p) => p.nRea === params.rea)),
  ONBOARDING_GET_INSTITUTION_TYPE_BY_PRODUCT: ({ params }) =>
    ok(mockInstitutionTypeByProductId(params.productId)),
  REQUIRED_DOCUMENTS_ENABLED: () => ok({ requiredDocumentsEnabled: true }),
  GET_REQUIRED_DOCUMENTS: () => ok(mockedRequiredDocuments),
  ONBOARDING_POST_ATTACHMENT: () => noContent,
  GET_ATTACHMENT_STATUS: () => ok(''),
  TRIGGER_ONBOARDING: () => noContent,
  ONBOARDING_GET_ONBOARDINGS: ({ params }) =>
    ok([
      {
        id: 'mock-onboarding-id',
        status: params?.status ?? 'REQUESTING',
        productId: 'prod-pagopa',
      },
    ]),
};

export async function mockFetch(
  { endpoint, endpointParams }: Endpoint,
  { params, data }: AxiosRequestConfig
): Promise<AxiosResponse | AxiosError> {
  const response = mockHandlers[endpoint]?.({ endpointParams: endpointParams ?? {}, params, data });
  if (response) {
    return response;
  }

  const msg = `NOT MOCKED REQUEST! {endpoint: ${endpoint}, endpointParams: ${JSON.stringify(
    endpointParams
  )}, params: ${JSON.stringify(params)}}`;
  console.error(msg);
  throw new Error(msg);
}
