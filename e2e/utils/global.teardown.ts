/// <reference types="node" />
import fs from 'fs';

import { e2eError, STORAGE_STATE_FILE } from './api-utils';
import { removeClaimedOnboardings } from './test-onboardings';

/** Removes what the tests could not, and fails the run if anything it created is left on DEV. */
async function globalTeardown() {
  try {
    const failures = await removeClaimedOnboardings();
    if (failures.length > 0) {
      throw e2eError(
        'CLEANUP',
        'onboardings created by this run are still on DEV:\n  - ' + failures.join('\n  - ')
      );
    }
  } finally {
    // It holds a live session token
    fs.rmSync(STORAGE_STATE_FILE, { force: true });
  }
}

export default globalTeardown;
