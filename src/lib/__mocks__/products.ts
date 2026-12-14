import type { InstitutionType, Product } from '../../../types';

export const mockInstitutionTypeByProductId = (productId: string | undefined) => {
  switch (productId) {
    case 'prod-interop':
      return {
        origins: [
          { institutionType: 'PA', origin: 'IPA', labelKey: 'pa' },
          { institutionType: 'GSP', origin: 'IPA', labelKey: 'gsp' },
          { institutionType: 'GSP', origin: 'SELC', labelKey: 'gsp' },
          { institutionType: 'SCEC', origin: 'SELC', labelKey: 'scec' },
          { institutionType: 'SA', origin: 'ANAC', labelKey: 'sa' },
          { institutionType: 'SCP', origin: 'INFOCAMERE', labelKey: 'scp' },
          { institutionType: 'AS', origin: 'IVASS', labelKey: 'as' },
          { institutionType: 'PRV', origin: 'SELC', labelKey: 'prv' },
        ],
      };
    case 'prod-pn':
    case 'prod-idpay':
      return {
        origins: [{ institutionType: 'PA', origin: 'IPA', labelKey: 'pa' }],
      };
    case 'prod-io':
      return {
        origins: [
          { institutionType: 'PA', origin: 'IPA', labelKey: 'pa' },
          { institutionType: 'GSP', origin: 'IPA', labelKey: 'gsp' },
          { institutionType: 'GSP', origin: 'SELC', labelKey: 'gsp' },
          { institutionType: 'PT', origin: 'SELC', labelKey: 'pt' },
        ],
      };
    case 'prod-pagopa':
      return {
        origins: [
          { institutionType: 'PA', origin: 'IPA', labelKey: 'pa' },
          { institutionType: 'GSP', origin: 'IPA', labelKey: 'gsp' },
          { institutionType: 'GSP', origin: 'SELC', labelKey: 'gsp' },
          { institutionType: 'GPU', origin: 'SELC', labelKey: 'gpu' },
          { institutionType: 'PSP', origin: 'SELC', labelKey: 'psp' },
          { institutionType: 'PT', origin: 'SELC', labelKey: 'pt' },
          { institutionType: 'PRV', origin: 'SELC', labelKey: 'oth' },
        ],
      };
    case 'prod-io-sign':
      return {
        origins: [
          { institutionType: 'PA', origin: 'IPA', labelKey: 'pa' },
          { institutionType: 'GSP', origin: 'IPA', labelKey: 'gsp' },
          { institutionType: 'GSP', origin: 'SELC', labelKey: 'gsp' },
        ],
      };
    case 'prod-idpay-merchant':
      return {
        origins: [{ institutionType: 'PRV', origin: 'SELC', labelKey: 'prv' }],
      };
    case 'prod-ced':
      return {
        origins: [
          { institutionType: 'PA', origin: 'IPA', labelKey: 'pa_ced' },
          { institutionType: 'PRV', origin: 'SELC', labelKey: 'prv_ced' },
        ],
      };
    case 'prod-rtp':
      return {
        origins: [{ institutionType: 'PSP', origin: 'SELC', labelKey: 'psp' }],
      };
    default:
      return undefined;
  }
};

const statusActive = 'ACTIVE';

const statusTesting = 'TESTING';

export const mockedProducts: Array<Product> = [
  {
    id: 'prod-pn',
    title: 'SEND - Servizio Notifiche digitali',
    status: statusActive,
  },
  {
    id: 'prod-pagopa',
    title: 'Piattaforma pagoPA',
    status: statusActive,
  },
  {
    id: 'prod-io',
    title: 'IO',
    status: statusActive,
  },
  {
    id: 'prod-io-premium',
    title: 'IO Premium',
    parentId: 'prod-io',
    status: statusActive,
  },
  {
    id: 'prod-dashboard-psp',
    title: 'pagoPA Insights',
    parentId: 'prod-pagopa',
    status: statusActive,
  },
  {
    id: 'prod-io-sign',
    title: 'Firma con IO',
    status: statusTesting, // Use case for not allowed onboarding
  },
  {
    id: 'prod-ciban',
    title: 'Check-IBAN',
    status: statusTesting, // Use case for not allowed onboarding
  },
  {
    id: 'prod-interop',
    title: 'Interoperabilità',
    status: statusActive,
  },
  {
    id: 'prod-idpay',
    title: 'IdPay',
    status: statusActive,
  },
  {
    id: 'prod-cgn',
    title: 'Carta Giovani',
    status: statusActive,
  },
  {
    id: 'prod-fd',
    title: 'Fideiussioni',
    status: statusActive,
  },
  {
    id: 'prod-fd-garantito',
    title: 'Fideiussioni',
    status: statusActive,
  },
  {
    id: 'prod-pn-dev',
    title: 'SEND_DEV',
    status: statusActive,
  },
  {
    id: 'prod-idpay-merchant',
    title: 'PARI',
    status: statusActive,
  },
  {
    id: 'prod-ced',
    title: 'Carta Europea della Disabilità',
    status: statusActive,
  },
  {
    id: 'prod-rtp',
    title: 'Request to pay',
    status: statusActive,
  },
];

export const institutionTypes: Array<InstitutionType> = [
  'PA',
  'GSP',
  'SCP',
  'PT',
  'AS',
  'SA',
  'PSP',
  'PRV',
  'PRV_PF',
];
