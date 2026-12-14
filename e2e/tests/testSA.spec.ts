import { test } from '../utils/fixtures';
import {
  BASE_URL_ONBOARDING,
  stepInstitutionType,
  stepSelectParty,
  stepFormData,
  stepAddManager,
  stepAddAdmin,
  PRODUCT_IDS_TEST_E2E,
  FILE_MOCK_PDF_CONTRACT,
  stepCompleteOnboarding,
} from '../utils/test-utils';

test('Test Success onboarding request for product prod-interop and institutionType SA', async ({
  page,
}) => {
  await page.goto(`${BASE_URL_ONBOARDING}/prod-interop`);
  await stepInstitutionType(page, 'Società di assicurazione');
  await stepSelectParty(page, undefined, 'GENERALI ITALIA S.P.A.');
  await stepFormData(page, PRODUCT_IDS_TEST_E2E.INTEROP, 'SA');
  await stepAddManager(page);
  await stepAddAdmin(page);
  await stepCompleteOnboarding(
    page,
    '00409920584',
    FILE_MOCK_PDF_CONTRACT.PA,
    PRODUCT_IDS_TEST_E2E.INTEROP
  );
});
