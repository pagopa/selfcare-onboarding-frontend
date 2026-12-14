import { test } from '../utils/fixtures';
import {
  BASE_URL_ONBOARDING,
  stepInstitutionType,
  stepAddAdmin,
  stepFormData,
  FILE_MOCK_PDF_CONTRACT,
  PRODUCT_IDS_TEST_E2E,
  stepCompleteOnboarding,
  TAX_CODES_BY_INSTITUTION_TYPE,
} from '../utils/test-utils';

test.fixme('Test Success onboarding request for product prod-pagopa and institutionType PT', async ({
  page,
}) => {
  await page.goto(`${BASE_URL_ONBOARDING}/prod-pagopa`);
  await stepInstitutionType(page, 'Partner tecnologico');
  await stepFormData(page, 'PT', undefined, undefined, TAX_CODES_BY_INSTITUTION_TYPE.PT);
  await stepAddAdmin(page, { institutionType: 'PT' });
  await stepCompleteOnboarding(
    page,
    TAX_CODES_BY_INSTITUTION_TYPE.PT,
    FILE_MOCK_PDF_CONTRACT.PA,
    PRODUCT_IDS_TEST_E2E.PAGOPA,
    'PT'
  );
});
