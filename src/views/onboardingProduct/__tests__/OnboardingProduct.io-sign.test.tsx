import '@testing-library/jest-dom';
import { test, vi } from 'vitest';
import '../../../locale';
import { PRODUCT_IDS } from '../../../utils/constants';
import { executeGoHome } from '../../../utils/test/navigation-test';
import { executeStepAddAdmin, executeStepAddManager } from '../../../utils/test/stepUsers-test';
import { verifySubmit } from '../../../utils/test/verifySubmit-test';
import {
  executeStepBillingData,
  executeStepInstitutionType,
  executeStepSearchParty,
  renderComponent,
} from './shared/stepHelpers';
import {
  fetchWithLogsSpy,
  mockedLocation,
  setupTestHooks,
} from './shared/testSetup';

vi.setConfig({ testTimeout: 80000 });
vi.mock('axios');

setupTestHooks();

test('Test: Successfull complete onboarding request of UO party for product prod-io-sign', async () => {
  renderComponent(PRODUCT_IDS.IO_SIGN);
  await executeStepInstitutionType(PRODUCT_IDS.IO_SIGN, 'PA');
  await executeStepSearchParty(
    PRODUCT_IDS.IO_SIGN,
    'PA',
    'denominazione uo test 1',
    'uoCode',
    fetchWithLogsSpy,
    'A1B2C3'
  );
  await executeStepBillingData(
    PRODUCT_IDS.IO_SIGN,
    'PA',
    false,
    true,
    'IPA',
    'denominazione uo test 1'
  );
  await executeStepAddManager(false);
  await executeStepAddAdmin(true, false, false, false, false, false);
  await verifySubmit(PRODUCT_IDS.IO_SIGN, 'PA', fetchWithLogsSpy, 'IPA', true, false, 'uoCode');
  await executeGoHome(mockedLocation);
});

test('Test: Successfull complete onboarding request of GSP party for product prod-io-sign', async () => {
  renderComponent(PRODUCT_IDS.IO_SIGN);
  await executeStepInstitutionType(PRODUCT_IDS.IO_SIGN, 'GSP');
  await executeStepSearchParty(
    PRODUCT_IDS.IO_SIGN,
    'GSP',
    'AGENCY X',
    'businessName',
    fetchWithLogsSpy
  );
  await executeStepBillingData(PRODUCT_IDS.IO_SIGN, 'GSP', false, false, 'IPA', 'AGENCY X');
  await executeStepAddManager(false);
  await executeStepAddAdmin(true, false, false, false, false, false);
  await verifySubmit(
    PRODUCT_IDS.IO_SIGN,
    'GSP',
    fetchWithLogsSpy,
    'IPA',
    false,
    false,
    'businessName'
  );
  await executeGoHome(mockedLocation);
});