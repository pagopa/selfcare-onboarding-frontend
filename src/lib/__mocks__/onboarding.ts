import type { InstitutionOnboardingInfoResource } from '../../../types';
import type { InstitutionsSearchResponse } from '../../api/generated/onboarding/InstitutionsSearchResponse';
import type { OnboardedParty } from '../../model/OnboardedParty';

export const mockedOnboardingData: Array<InstitutionOnboardingInfoResource> = [
  {
    geographicTaxonomies: [{ code: '23233', desc: 'Milano' }],
    institution: {
      id: '55897f04-bafd-4bc9-b646-0fd027620c1b',
      billingData: {
        businessName: 'Comune di Milano',
        registeredOffice: 'Milano, Piazza Colonna 370',
        zipCode: '20021',
        digitalAddress: 'comune.milano@pec.it',
        taxCode: '33445673222',
        vatNumber: '33445673221',
        // recipientCode: 'M5UXCR1',
        geographicTaxonomies: [
          {
            code: '058091',
            desc: 'Firenze - Comune',
          },
        ],
      },
      city: 'Milano',
      country: 'IT',
      county: 'MI',
      institutionType: 'PA',
      origin: 'IPA',
      originId: '1',
    },
  },
  {
    geographicTaxonomies: [{ code: '23233', desc: 'Milano' }],
    institution: {
      id: '999c63d8-554d-4376-233s-4caf2a73822a',
      billingData: {
        businessName: 'Comune di Udine',
        registeredOffice: 'Udine, Piazza Colonna 370',
        zipCode: '21200',
        digitalAddress: 'comune.udine@pectest.it',
        taxCode: '33445673211',
        vatNumber: '33445673211',
        recipientCode: 'M2UHYR1',
        geographicTaxonomies: [
          {
            code: '058091',
            desc: 'Udine - Comune',
          },
        ],
        supportEmail: 'comune.udine@pec.it',
      },
      city: 'Milano',
      county: 'MI',
      country: 'IT',
      institutionType: 'GSP',
      origin: 'IPA',
      originId: '1',
      assistanceContacts: {
        supportEmail: 'supportemail@mockmail.it',
      },
      companyInformations: {
        businessRegisterPlace: 'register Place test',
        rea: 'RM-654321',
        shareCapital: '23456',
      },
    },
  },
  {
    geographicTaxonomies: [{ code: '23233', desc: 'Milano' }],
    institution: {
      id: '370c63d8-1b76-4376-a725-4caf2a73822a',
      billingData: {
        businessName: 'Comune di Bollate',
        registeredOffice: 'Bollate, Piazza Colonna 370',
        zipCode: '20021',
        digitalAddress: 'comune.bollate@pec.it',
        taxCode: 'BBBBBB11A11A123K',
        vatNumber: '12345678901',
        recipientCode: 'M2UHYR1',
        geographicTaxonomies: [
          {
            code: '058091',
            desc: 'Firenze - Comune',
          },
        ],
        supportEmail: 'comune.bollate@pec.it',
      },
      city: 'Bollate',
      country: 'IT',
      county: 'BO',
      institutionType: 'PA',
      origin: 'IPA',
      originId: '1',
      assistanceContacts: {
        supportEmail: 'a@a.it',
      },
      companyInformations: {
        businessRegisterPlace: 'register Place test',
        rea: 'RM-123456',
        shareCapital: '123456',
      },
    },
  },
  {
    geographicTaxonomies: [],
    institution: {
      id: '92078570527',
      billingData: {
        businessName: 'Comune di Bollate AOO',
        registeredOffice: 'Bollate, Piazza Colonna 370',
        zipCode: '20021',
        digitalAddress: 'comune.bollate@pec.it',
        taxCode: '92078570527',
        vatNumber: '92078570523',
        recipientCode: 'M2UHYR1',
        geographicTaxonomies: [
          {
            code: '058091',
            desc: 'Firenze - Comune',
          },
        ],
        supportEmail: 'comune.bollate@pec.it',
      },
      institutionType: 'PA',
      city: 'Bollate',
      country: 'IT',
      county: 'BO',
      origin: 'IPA',
      originId: '1',
      assistanceContacts: {
        supportEmail: 'a@a.it',
      },
      companyInformations: {
        businessRegisterPlace: 'register Place test',
        rea: 'RM-123456',
        shareCapital: '123456',
      },
    },
  },
];

export const mockedPspOnboardingData: Array<InstitutionOnboardingInfoResource> = [
  {
    institution: {
      id: 'e8ea8aed-4c57-4f56-bc4e-7d52519a4c7a',
      institutionType: 'PSP',
      billingData: {
        businessName: 'Antico Credito Arcorese',
        registeredOffice: 'Via Umberto I',
        digitalAddress: 'antico.credito.arcorese@test.it',
        zipCode: '20862',
        taxCode: '25301208621',
        vatNumber: '25301208621',
        recipientCode: 'A1B2V3',
        publicServices: false,
        certified: false,
        geographicTaxonomies: [
          {
            code: '108004',
            desc: 'ARCORE - COMUNE',
          },
        ],
      },
      paymentServiceProvider: {
        businessRegisterNumber: '12345678910',
        legalRegisterName: 'N/A',
        legalRegisterNumber: 'N/A',
        abiCode: '25301',
        vatNumberGroup: false,
      },
      dataProtectionOfficer: {
        address: 'N/A',
        pec: 'inidirizzo.test.pec@test.it',
        email: 'parini@test.it',
      },
      city: 'Arcore',
      county: 'MB',
      country: 'IT',
      origin: 'SELC',
      originId: '1',
      companyInformations: {},
      assistanceContacts: {},
    },
    geographicTaxonomies: [
      {
        code: '108004',
        desc: 'ARCORE - COMUNE',
      },
    ],
  },
  {
    institution: {
      id: 'b2d5f9c3-7a6b-4f89-9e8d-1f4cfa2b6e42',
      institutionType: 'PSP',
      billingData: {
        businessName: 'Banca Popolare di Milano',
        registeredOffice: 'Piazza Meda 4',
        legalForm: undefined,
        digitalAddress: 'info@bpm.it',
        zipCode: '20121',
        taxCode: '98765432101',
        vatNumber: '98765432101',
        recipientCode: 'Z9X8Y1',
        publicServices: false,
        certified: true,
        geographicTaxonomies: [
          {
            code: '201001',
            desc: 'MILANO - COMUNE',
          },
        ],
      },
      paymentServiceProvider: {
        businessRegisterNumber: '56789123456',
        legalRegisterName: 'BP Milano',
        legalRegisterNumber: '34',
        abiCode: '98765',
        vatNumberGroup: true,
      },
      dataProtectionOfficer: {
        address: 'Via Manzoni 12',
        pec: 'pec@bpm.it',
        email: 'dpo@bpm.it',
      },
      city: 'Milano',
      country: 'IT',
      county: 'MI',
      origin: 'SELC',
      originId: '1',
      companyInformations: {},
    },
    geographicTaxonomies: [
      {
        code: '201001',
        desc: 'MILANO - COMUNE',
      },
    ],
  },
  {
    institution: {
      id: 'c3e1a7f2-5c6d-4d99-8b71-2e0fa8b3e932',
      institutionType: 'PSP',
      billingData: {
        businessName: 'Credito Emiliano S.p.A.',
        registeredOffice: 'Via Emilia Ovest 123',
        digitalAddress: 'info@credem.it',
        zipCode: '42122',
        taxCode: '65432109876',
        vatNumber: '65432109876',
        recipientCode: 'Q1W2E3',
        publicServices: true,
        certified: false,
        geographicTaxonomies: [
          {
            code: '404010',
            desc: 'REGGIO EMILIA - COMUNE',
          },
        ],
      },
      paymentServiceProvider: {
        businessRegisterNumber: '4321098765',
        legalRegisterName: 'Credito Emiliano',
        legalRegisterNumber: '56',
        abiCode: '65432',
        vatNumberGroup: false,
      },
      dataProtectionOfficer: {
        address: 'Piazza Prampolini 5',
        pec: 'pec@credem.it',
        email: 'dpo@credem.it',
      },
      city: 'Reggio Emilia',
      county: 'RE',
      country: 'IT',
      origin: 'SELC',
      originId: '1',
      companyInformations: {},
      assistanceContacts: {},
    },
    geographicTaxonomies: [
      {
        code: '404010',
        desc: 'REGGIO EMILIA - COMUNE',
      },
    ],
  },
];

// Onboarded PSP returned by GET /v1/institutions/search (same institution as
// mockedPspOnboardingData[0]), with every field a PSP onboarded on prod-pagopa carries.
export const mockedPspInstitutionsSearch: InstitutionsSearchResponse = {
  institutions: [
    {
      id: 'e8ea8aed-4c57-4f56-bc4e-7d52519a4c7a',
      externalId: '25301208621',
      origin: 'SELC',
      originId: '25301208621',
      description: 'Antico Credito Arcorese',
      institutionType: 'PSP',
      digitalAddress: 'antico.credito.arcorese@test.it',
      address: 'Via Umberto I',
      zipCode: '20862',
      taxCode: '25301208621',
      city: 'Arcore',
      county: 'MB',
      country: 'IT',
      istatCode: '108004',
      geographicTaxonomies: [{ code: '108004', desc: 'ARCORE - COMUNE' }],
      attributes: [],
      onboarding: [
        {
          productId: 'prod-pagopa',
          tokenId: '3f1c2b9a-6d7e-4a8b-9c0d-1e2f3a4b5c6d',
          status: 'ACTIVE',
          billing: {
            vatNumber: '25301208621',
            recipientCode: 'A1B2V3',
            publicServices: false,
            taxCodeInvoicing: '25301208621',
          },
          createdAt: new Date('2024-03-12T09:30:00Z'),
          updatedAt: new Date('2024-03-15T14:45:00Z'),
          isAggregator: false,
          institutionType: 'PSP',
          origin: 'SELC',
          originId: '25301208621',
          isPartnerTech: false,
        },
      ],
      paymentServiceProvider: {
        abiCode: '25301',
        businessRegisterNumber: '12345678910',
        legalRegisterNumber: '24',
        legalRegisterName: 'Albo delle banche',
        vatNumberGroup: false,
      },
      dataProtectionOfficer: {
        address: 'Via Umberto I, 20862 Arcore (MB)',
        email: 'dpo@anticocreditoarcorese.it',
        pec: 'dpo.anticocreditoarcorese@pec.it',
      },
      rea: 'MB-1234567',
      shareCapital: '1000000',
      businessRegisterPlace: 'Monza e Brianza',
      supportEmail: 'assistenza@anticocreditoarcorese.it',
      supportPhone: '0391234567',
      imported: false,
      createdAt: new Date('2024-03-12T09:30:00Z'),
      updatedAt: new Date('2024-03-15T14:45:00Z'),
      delegation: false,
      logo: 'https://selfcare.pagopa.it/institutions/e8ea8aed-4c57-4f56-bc4e-7d52519a4c7a/logo.png',
      isTest: false,
      legalForm: 'Società per azioni',
    },
  ],
};

export const mockedOnboardedParties: Array<OnboardedParty> = [
  {
    id: '1',
    description: 'onboardedParty1',
    institutionType: 'PA',
    origin: 'IPA',
    originId: 'sdsdee',
    productId: 'prod-io',
    taxCode: '00000000000',
  },
  {
    id: '2',
    description: 'onboardedParty2',
    institutionType: 'PA',
    origin: 'IPA',
    originId: 'sdsdee',
    productId: 'prod-io',
    taxCode: '00000000000',
    subunitCode: 'AAA111',
  },
  {
    id: '3',
    description: 'onboardedParty3',
    institutionType: 'PRV_PF',
    origin: 'PDND_INFOCAMERE',
    originId: 'sdsdee',
    productId: 'prod-idpay-merchant',
    taxCode: 'RSSLCU80A01F205N',
  },
  {
    id: '4',
    description: 'onboardedParty4',
    institutionType: 'PRV_PF',
    origin: 'PDND_INFOCAMERE',
    originId: 'sdsdee',
    productId: 'prod-idpay-merchant',
    taxCode: '12345678901',
  },
  {
    id: '5',
    description: 'onboardedPartyAoo',
    institutionType: 'PA',
    origin: 'IPA',
    originId: 'sdsdee4',
    productId: 'prod-io-sign',
    taxCode: '92078570527',
    subunitCode: 'A356E00',
  },
];
