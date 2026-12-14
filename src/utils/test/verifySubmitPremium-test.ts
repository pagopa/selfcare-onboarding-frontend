import { waitFor } from '@testing-library/react';
import { MockInstance } from 'vitest';
import { mockedPspOnboardingData } from '../../lib/__mocks__/onboarding';
import { nationalValue } from '../../model/GeographicTaxonomies';
import { PRODUCT_IDS } from '../constants';
import { ENV } from '../env';

const billingData2billingDataRequestIoPremium = () => ({
  businessName: 'Comune di Milano',
  registeredOffice: 'Milano, Piazza Colonna 370',
  digitalAddress: 'comune.milano@pec.it',
  zipCode: '20021',
  taxCode: '33445673222',
  // An ACCEPTED SDI code resolves the UO and prefills the invoicing tax code.
  taxCodeInvoicing: '87654321098',
  vatNumber: undefined,
  recipientCode: 'A1B2C3',
});

const billingData2billingDataRequestPspDashboard = () => ({
  businessName: 'Banca Popolare di Milano',
  registeredOffice: 'Piazza Meda 4',
  digitalAddress: 'info@bpm.it',
  zipCode: '20121',
  taxCode: '98765432101',
  vatNumber: undefined,
  taxCodeInvoicing: undefined,
  recipientCode: 'Z9X8Y1',
  legalForm: undefined,
});
export const verifySubmitPostLegalsIoPremium = async (fetchWithLogsSpy: MockInstance) => {
  await waitFor(() => {
    const postLegalsCalls = fetchWithLogsSpy.mock.calls.filter(
      (call) => call[0]?.endpoint === 'ONBOARDING_POST_LEGALS'
    );

    expect(postLegalsCalls.length).toBeGreaterThan(0);

    const lastPostLegalsCall = postLegalsCalls[postLegalsCalls.length - 1];

    expect(lastPostLegalsCall).toEqual([
      {
        endpoint: 'ONBOARDING_POST_LEGALS',
      },
      {
        method: 'POST',
        data: {
          users: [
            {
              name: 'NAME',
              surname: 'SURNAME',
              role: 'MANAGER',
              taxCode: 'SRNNMA80A01A794F',
              email: 'b@b.bb',
            },
          ],
          billingData: {
            ...billingData2billingDataRequestIoPremium(),
            legalForm: undefined,
          },
          pspData: undefined,
          institutionLocationData: {
            city: 'Milano',
            country: 'IT',
            county: 'MI',
          },
          institutionType: 'PA',
          origin: 'IPA',
          originId: '1',
          pricingPlan: 'C0',
          geographicTaxonomies: ENV.GEOTAXONOMY.SHOW_GEOTAXONOMY
            ? [{ code: nationalValue, desc: 'ITALIA' }]
            : [],
          productId: PRODUCT_IDS.IO_PREMIUM,
          subunitCode: undefined,
          subunitType: undefined,
          taxCode: '33445673222',
          companyInformations: undefined,
        },
      },
      expect.any(Function),
    ]);
  });
};

export const verifySubmitPostLegalsPspDashBoard = async (fetchWithLogsSpy: MockInstance) => {
  const postLegalsCalls = fetchWithLogsSpy.mock.calls.filter(
    (call) => call[0]?.endpoint === 'ONBOARDING_POST_LEGALS'
  );

  expect(postLegalsCalls.length).toBeGreaterThan(0);

  const lastPostLegalsCall = postLegalsCalls[postLegalsCalls.length - 1];

  expect(lastPostLegalsCall).toEqual([
    {
      endpoint: 'ONBOARDING_POST_LEGALS',
    },
    {
      method: 'POST',
      data: {
        users: [
          {
            name: 'NAME',
            surname: 'SURNAME',
            role: 'MANAGER',
            taxCode: 'SRNNMA80A01A794F',
            email: 'b@b.bb',
          },
        ],
        billingData: billingData2billingDataRequestPspDashboard(),
        pspData: {
          businessRegisterNumber: '56789123456',
          legalRegisterName: 'BP Milano',
          legalRegisterNumber: '34',
          abiCode: '98765',
          vatNumberGroup: true,
          dpoData: {
            address: 'Via Manzoni 12',
            pec: 'pec@bpm.it',
            email: 'dpo@bpm.it',
          },
        },
        institutionType: 'PSP',
        origin: 'SELC',
        originId: '98765432101',
        companyInformations: {
          businessRegisterPlace: undefined,
          rea: undefined,
          shareCapital: undefined,
        },
        geographicTaxonomies: [],
        institutionLocationData: {
          city: 'Milano',
          country: 'IT',
          county: 'MI',
        },
        productId: PRODUCT_IDS.DASHBOARD_PSP,
        taxCode: mockedPspOnboardingData[1].institution.billingData.taxCode,
        subunitCode: undefined,
        subunitType: undefined,
      },
    },
    expect.any(Function),
  ]);
};
