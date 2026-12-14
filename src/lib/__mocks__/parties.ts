import type { UserRole } from '@pagopa/selfcare-common-frontend/lib/utils/constants';
import type {
  ANACParty,
  InsuranceCompaniesResource,
  SelfcareParty,
  StationResource,
} from '../../../types';

const createPartyEntity = (
  externalId: string,
  originId: string,
  id: string,
  description: string,
  urlLogo: string,
  address: string,
  digitalAddress: string,
  taxCode: string,
  zipCode: string,
  istatCode: string,
  userRole: UserRole = 'ADMIN',
  origin: string = 'IPA'
) => ({
  externalId,
  originId,
  id,
  description,
  urlLogo,
  address,
  digitalAddress,
  taxCode,
  zipCode,
  userRole,
  origin,
  istatCode,
});

const createPartyEntityInfoCamere = (
  businessTaxId: string,
  businessName: string,
  legalNature: string,
  legalNatureDescription: string,
  cciaa: string,
  nRea: string,
  businessStatus: string,
  city: string,
  county: string,
  zipCode: string,
  address: string,
  digitalAddress: string
) => ({
  businessTaxId,
  businessName,
  legalNature,
  legalNatureDescription,
  cciaa,
  nRea,
  businessStatus,
  city,
  county,
  zipCode,
  address,
  digitalAddress,
});

export const mockedBaseParties: Array<SelfcareParty> = [
  {
    id: '43446',
    description: 'Comune di Milano',
    userRole: 'ADMIN',
  },
  {
    id: '775644',
    description: 'Comune di Gessate',
    userRole: 'ADMIN',
  },
  {
    id: '76767645',
    description: 'Comune di Venezia',
    userRole: 'ADMIN',
  },
  {
    id: '23231',
    description: 'Comune di Bollate',
    userRole: 'ADMIN',
  },
  {
    id: '5454679',
    description: 'Comune di Udine',
    userRole: 'ADMIN',
  },
  {
    id: '31415',
    description: 'Comune di Lodi',
    userRole: 'ADMIN',
    institutionType: 'PA',
  },
];

export const mockedBasePspParties: Array<SelfcareParty> = [
  {
    id: '54557',
    description: 'Banca del Monte di Lucca S.p.A.',
    userRole: 'ADMIN',
  },
  {
    id: '886755',
    description: 'Banca del Fucino - S.p.A.',
    userRole: 'ADMIN',
  },
];

export const mockedPspParties = [
  createPartyEntity(
    '44556784333',
    '8576',
    '54557',
    'Banca del Monte di Lucca S.p.A.',
    'logo1',
    'address1',
    'a@aa.com',
    '44556784333',
    '33456',
    '193161',
    'ADMIN',
    'N'
  ),
  createPartyEntity(
    'externalId2',
    '767764',
    '886755',
    'Banca del Fucino - S.p.A.',
    'logo2',
    'address2',
    'a@cd.com',
    '222333444567',
    '33406',
    'istat2',
    'ADMIN',
    'NONE'
  ),
];

export const mockedParties = [
  createPartyEntity(
    '33445673222',
    '8576',
    '43446',
    'Comune di Milano',
    'logo1',
    'address1',
    'a@aa.com',
    '33445673222',
    '22345',
    '082050'
  ),
  createPartyEntity(
    'externalId2',
    '656653',
    '23231',
    'Comune di Bollate',
    'logo2',
    'address2',
    'a@cd.com',
    '11122233345',
    '22395',
    'istat2'
  ),
  createPartyEntity(
    'externalId3',
    '3232245',
    '76767645',
    'Comune di Venezia',
    'logo',
    'address',
    'a@aa.com',
    '33322268945',
    '02102',
    'istat3'
  ),
  createPartyEntity(
    'externalId4',
    '4545fg',
    '775644',
    'Comune di Gessate',
    'logo',
    '33445673210',
    'address4',
    'b@bb.com',
    '00022',
    'istat4'
  ),
  createPartyEntity(
    '33445673211',
    '57677',
    '5454679',
    'Comune di Udine',
    'logo',
    'address5',
    'b@cc.com',
    '33445673211',
    '33344',
    '082051',
    'ADMIN',
    'INFOCAMERE'
  ),
  createPartyEntity(
    'onboarded_externalId',
    'or2325',
    'p23412',
    'onboarded',
    'logo',
    'address',
    'a@aa.com',
    'BBBBBB22B22B234K',
    '12125',
    'istat6'
  ),
  createPartyEntity(
    'aooId',
    'or2325',
    'p4341',
    'test Aooo',
    'logo',
    'address',
    'a@aa.com',
    'BBBBBB22B22B234K',
    '12125',
    'istat7'
  ),
];

export const mockedPartiesFromInfoCamere = [
  createPartyEntityInfoCamere(
    '00112233445',
    'Mocked business 1',
    'SP',
    'Società per azioni',
    'MO',
    '123456',
    'Registrata',
    'Modena',
    'MO',
    '44444',
    'Via Roma 1',
    'business@test.pec.com'
  ),
];

export const mockedInsuranceResource: InsuranceCompaniesResource = {
  count: 5,
  items: [
    {
      address: 'addres',
      description: 'mocked foreign insurance company 1',
      digitalAddress: 'email@example.com',
      id: '12345678911',
      origin: 'IVASS',
      istatCode: '233',
      originId: '233DC',
      registerType: 'Elenco II -',
      taxCode: '12345678911',
      workType: 'string',
    },
    {
      address: 'addressd',
      description: 'mocked foreign insurance company 2',
      digitalAddress: 'email@mailtest.com',
      id: '11987654321',
      origin: 'IVASS',
      originId: '2323H',
      istatCode: '233',
      registerType: 'Elenco II -',
      taxCode: '11987654321',
      workType: 'worktype',
    },
    {
      address: 'addressd54',
      description: 'mocked italian insurance company 1',
      digitalAddress: 'email@mock.com',
      id: '66557744831',
      origin: 'IVASS',
      originId: '232DC',
      istatCode: '233',
      registerType: 'Elenco I -',
      taxCode: '66557744831',
      workType: 'worktype',
    },
    {
      address: 'addres',
      description: 'mocked italian insurance company 2',
      digitalAddress: 'email@example.com',
      id: '11223323',
      origin: 'IVASS',
      istatCode: '233',
      originId: '6654D',
      registerType: 'Sezione II -',
      taxCode: '',
      workType: 'string',
    },
    {
      address: 'addres',
      description: 'mocked italian insurance company without taxcode',
      digitalAddress: 'email@example.com',
      id: '11223323',
      origin: 'IVASS',
      istatCode: '233',
      originId: '4431B',
      registerType: 'Sezione I -',
      workType: 'string',
    },
  ],
};

export const mockedANACParties: Array<ANACParty> = [
  {
    anacEnabled: false,
    anacEngaged: false,
    description: 'descriptionAnac1',
    digitalAddress: 'email@example.com',
    id: 'id2',
    originId: '12345678911',
    taxCode: '12345678911',
  },
  {
    anacEnabled: false,
    anacEngaged: false,
    description: 'descriptionAnac2',
    digitalAddress: 'email2@example.com',
    id: 'id3',
    originId: '11223344551',
    taxCode: '11223344551',
  },
];

export const mockedStationResource: StationResource = {
  count: 0,
  items: mockedANACParties,
};
