import { test as base } from '@playwright/test';

import { removeClaimedOnboardings } from './test-onboardings';

/**
 * The `test` every spec must use: after each test, whatever its outcome, it removes the
 * onboardings the test claimed. Some tests onboard the same party one after the other.
 *
 * What cannot be removed does not change the test result: it is noted on the test and global
 * teardown tries again, then fails the run.
 */
export const test = base.extend<{ removeTestOnboardings: void }>({
  removeTestOnboardings: [
    // eslint-disable-next-line no-empty-pattern -- Playwright requires an object pattern here
    async ({}, use, testInfo) => {
      await use();
      const failures = await removeClaimedOnboardings(
        (claimed) => claimed.testId === testInfo.testId
      );
      for (const failure of failures) {
        testInfo.annotations.push({ type: 'e2e-cleanup', description: failure });
      }
    },
    // Up to 90s waiting for the backend to complete an onboarding, plus the removal itself
    { auto: true, timeout: 150000 },
  ],
});

export { expect } from '@playwright/test';
