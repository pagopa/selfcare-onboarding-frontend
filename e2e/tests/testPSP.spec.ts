import { test } from '../utils/fixtures';
import {
  stepClaimSubmittedOnboarding,
  BASE_URL_ONBOARDING,
  FILE_MOCK_PDF_CONTRACT,
  PRODUCT_IDS_TEST_E2E,
  TAX_CODES_BY_INSTITUTION_TYPE,
  stepAddAdmin,
  stepAddManager,
  stepCompleteOnboarding,
  stepFormData,
  stepInstitutionType,
  stepSelectPartyByCF,
} from '../utils/test-utils';

test('Test Success onboarding request for product prod-pagopa and institutionType PSP', async ({
  page,
}) => {
  await page.goto(`${BASE_URL_ONBOARDING}/prod-pagopa`);
  await stepInstitutionType(page, 'Prestatori Servizi di Pagamento');
  await stepFormData(page, 'PSP', undefined, undefined, TAX_CODES_BY_INSTITUTION_TYPE.PSP);
  await stepAddManager(page);
  await stepAddAdmin(page);
  await stepClaimSubmittedOnboarding(
    TAX_CODES_BY_INSTITUTION_TYPE.PSP,
    PRODUCT_IDS_TEST_E2E.PAGOPA
  );
});

test('Test Success onboarding request for product prod-rtp and institutionType PSP', async ({
  page,
}) => {
  await page.goto(`${BASE_URL_ONBOARDING}/prod-rtp`);
  await stepSelectPartyByCF(page, '01153230360');
  await page.getByRole('button', { name: 'Continua' }).click();
  await stepAddManager(page);
  await stepAddAdmin(page);
  await stepCompleteOnboarding(
    page,
    '01153230360',
    FILE_MOCK_PDF_CONTRACT.PA,
    PRODUCT_IDS_TEST_E2E.RTP
  );
});
