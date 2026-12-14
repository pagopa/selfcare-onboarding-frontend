/// <reference types="node" />
/**
 * Deletes COMPLETED onboardings from DEV, by id: for the test leftovers the global setup
 * preflight stops on. Check they are not someone else's first.
 *
 *   APIM_SUBSCRIPTION_KEY=... yarn cleanup:ids <onboardingId> [<onboardingId> ...]
 */
import { deleteOnboarding } from '../utils/api-utils';

const run = async () => {
  const ids = process.argv.slice(2);
  if (ids.length === 0) {
    throw new Error('Usage: yarn cleanup:ids <onboardingId> [<onboardingId> ...]');
  }
  for (const id of ids) {
    await deleteOnboarding(id);
    console.log(`Deleted ${id}`);
  }
};

run().catch((error: Error) => {
  console.error(error.message);
  process.exit(1);
});
