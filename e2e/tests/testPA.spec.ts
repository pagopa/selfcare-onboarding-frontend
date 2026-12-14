import { test } from '../utils/fixtures';
import {
  stepAddAdmin,
  stepAddManager,
  stepInstitutionType,
  stepSelectParty,
  BASE_URL_ONBOARDING,
  stepUploadAggregatorCsv,
  FILE_MOCK_CSV_AGGREGATOR,
  stepFormData,
  PRODUCT_IDS_TEST_E2E,
  stepCompleteOnboarding,
  FILE_MOCK_PDF_CONTRACT,
  stepSelectPartyByCF,
} from '../utils/test-utils';

test('Test Success onboarding request for product prod-pagopa and institutionType PA', async ({
  page,
}) => {
  await page.goto(`${BASE_URL_ONBOARDING}/prod-pagopa`);
  await stepInstitutionType(page, 'Pubblica Amministrazione');
  await stepSelectParty(page);
  await stepFormData(page, PRODUCT_IDS_TEST_E2E.PAGOPA, 'PA');
  await stepAddManager(page);
  await stepAddAdmin(page);
  await stepCompleteOnboarding(
    page,
    '01944590221',
    FILE_MOCK_PDF_CONTRACT.PA,
    PRODUCT_IDS_TEST_E2E.PAGOPA
  );
});

test('Test Success onboarding request for product prod-io and institutionType PA', async ({
  page,
}) => {
  await page.goto(`${BASE_URL_ONBOARDING}/prod-io`);
  await stepInstitutionType(page, 'Pubblica Amministrazione');
  await stepSelectPartyByCF(page, '93022940618');
  await stepFormData(page, PRODUCT_IDS_TEST_E2E.IO, 'PA');
  await stepAddManager(page);
  await stepAddAdmin(page);
  await stepCompleteOnboarding(
    page,
    '93022940618',
    FILE_MOCK_PDF_CONTRACT.PA,
    PRODUCT_IDS_TEST_E2E.IO
  );
});

test('Test Success onboarding request for product prod-io and institutionType PA with aggregator party', async ({
  page,
}) => {
  await page.goto(`${BASE_URL_ONBOARDING}/prod-io`);
  await stepInstitutionType(page, 'Pubblica Amministrazione');
  await stepSelectPartyByCF(page, '94155940631', undefined, true);
  await stepFormData(page, PRODUCT_IDS_TEST_E2E.IO, 'PA');
  await stepAddManager(page);
  await stepAddAdmin(page, { aggregator: true });
  await stepUploadAggregatorCsv(
    page,
    'Indica i soggetti aggregati per IO',
    FILE_MOCK_CSV_AGGREGATOR.IO
  );
  await stepCompleteOnboarding(
    page,
    '94155940631',
    FILE_MOCK_PDF_CONTRACT.PA,
    PRODUCT_IDS_TEST_E2E.IO
  );
});

test('Test Success onboarding request for product prod-io-sign and institutionType PA', async ({
  page,
}) => {
  await page.goto(`${BASE_URL_ONBOARDING}/prod-io-sign`);
  await stepInstitutionType(page, 'Pubblica Amministrazione');
  await stepSelectPartyByCF(page, '93022940618');
  await stepFormData(page, PRODUCT_IDS_TEST_E2E.IO_SIGN, 'PA');
  await stepAddManager(page);
  await stepAddAdmin(page);
  await stepCompleteOnboarding(
    page,
    '93022940618',
    FILE_MOCK_PDF_CONTRACT.PA,
    PRODUCT_IDS_TEST_E2E.IO_SIGN
  );
});

test('Test Success onboarding request for product prod-interop and institutionType PA', async ({
  page,
}) => {
  await page.goto(`${BASE_URL_ONBOARDING}/prod-interop`);
  await stepInstitutionType(page, 'Pubblica Amministrazione');
  await stepSelectPartyByCF(page, '93022940618');
  await stepFormData(page, PRODUCT_IDS_TEST_E2E.INTEROP, 'PA');
  await stepAddManager(page);
  await stepAddAdmin(page);
  await stepCompleteOnboarding(
    page,
    '93022940618',
    FILE_MOCK_PDF_CONTRACT.PA,
    PRODUCT_IDS_TEST_E2E.INTEROP
  );
});

test('Test Success onboarding request for product prod-pn and institutionType PA (default)', async ({
  page,
}) => {
  await page.goto(`${BASE_URL_ONBOARDING}/prod-pn`);
  await stepSelectParty(page, undefined, 'Fondazione Toscana Gabriele');
  await stepFormData(page, PRODUCT_IDS_TEST_E2E.SEND, 'PA');
  await stepAddManager(page);
  await stepAddAdmin(page);
  await stepCompleteOnboarding(
    page,
    '93062260505',
    FILE_MOCK_PDF_CONTRACT.PA,
    PRODUCT_IDS_TEST_E2E.SEND
  );
});

test('Test Success onboarding request for product prod-pn and institutionType PA (default) with aggregator party', async ({
  page,
}) => {
  await page.goto(`${BASE_URL_ONBOARDING}/prod-pn`);
  await stepSelectPartyByCF(page, '91199120378', undefined, true);
  await stepFormData(page, PRODUCT_IDS_TEST_E2E.SEND, 'PA', true);
  await stepAddManager(page);
  await stepAddAdmin(page, { aggregator: true });
  await stepUploadAggregatorCsv(
    page,
    'Indica i soggetti aggregati per SEND - Servizio Notifiche Digitali',
    FILE_MOCK_CSV_AGGREGATOR.SEND
  );
  await stepCompleteOnboarding(
    page,
    '91199120378',
    FILE_MOCK_PDF_CONTRACT.PA,
    PRODUCT_IDS_TEST_E2E.SEND
  );
});

test('Test Success onboarding request for product prod-ced and institutionType PA', async ({
  page,
}) => {
  await page.goto(`${BASE_URL_ONBOARDING}/prod-ced`);
  await stepInstitutionType(page, 'Soggetti pubblici');
  await stepSelectPartyByCF(page, '97187780826');
  await stepFormData(page, PRODUCT_IDS_TEST_E2E.CED, 'PA');
  await stepAddManager(page, PRODUCT_IDS_TEST_E2E.CED);
  await stepAddAdmin(page);
  await stepCompleteOnboarding(
    page,
    '97187780826',
    FILE_MOCK_PDF_CONTRACT.PA,
    PRODUCT_IDS_TEST_E2E.CED
  );
});
