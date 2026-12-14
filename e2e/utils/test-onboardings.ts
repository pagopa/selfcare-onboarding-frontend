/// <reference types="node" />
/**
 * Tracks the onboardings the suite creates on DEV, which other people use too:
 *
 * 1. global setup saves the ids already on DEV for the suite's tax codes (the baseline);
 * 2. a test that submits an onboarding claims it: the only new one for its tax code and product,
 *    saved in the ledger;
 * 3. after each test (fixtures.ts) and at the end of the run (global teardown) the onboardings in
 *    the ledger are removed.
 *
 * Onboardings that are not in the ledger are never removed.
 */
import fs from 'fs';
import path from 'path';
import { test } from '@playwright/test';

import {
  cancelOnboarding,
  deleteOnboarding,
  e2eError,
  findOnboarding,
  listOnboardings,
  Onboarding,
} from './api-utils';
import { SUITE_SCENARIOS } from './onboarding-scenarios';

const BASELINE_FILE = path.resolve(__dirname, '../onboarding-baseline.json');
const LEDGER_FILE = path.resolve(__dirname, '../onboarding-ledger.json');

/** Tax code -> ids of the onboardings that were on DEV before the run. */
type Baseline = Record<string, Array<string>>;
type Claimed = Onboarding & { testId: string; contractUploaded?: boolean };

const readJson = <T>(file: string, fallback: T): T =>
  fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf-8')) : fallback;

const writeJson = (file: string, data: unknown) =>
  fs.writeFileSync(file, JSON.stringify(data, null, 2));

const readLedger = (): Array<Claimed> => readJson(LEDGER_FILE, []);

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Reads every 2s until `isDone` holds or `timeoutMs` has passed; returns the last value read. */
const pollUntil = async <T>(
  read: () => Promise<T>,
  isDone: (value: T) => boolean,
  timeoutMs: number
): Promise<T> => {
  const deadline = Date.now() + timeoutMs;
  let value = await read();
  while (!isDone(value) && Date.now() < deadline) {
    await sleep(2000);
    value = await read();
  }
  return value;
};

/** Global setup: saves what is on DEV before the run, starts an empty ledger, returns it all. */
export const saveBaseline = async (): Promise<Array<Onboarding>> => {
  const taxCodes = [...new Set(SUITE_SCENARIOS.map((scenario) => scenario.taxCode))];
  const baseline: Baseline = {};
  const existing: Array<Onboarding> = [];
  for (const taxCode of taxCodes) {
    const onboardings = await listOnboardings(taxCode);
    baseline[taxCode] = onboardings.map((onboarding) => onboarding.id);
    existing.push(...onboardings);
  }
  writeJson(BASELINE_FILE, baseline);
  writeJson(LEDGER_FILE, []);
  return existing;
};

/**
 * The backend moves an onboarding on by itself - REQUEST to PENDING or TOBEVALIDATED after the
 * submission, PENDING to COMPLETED after the contract upload - and overwrites whatever status it
 * has meanwhile. So the suite waits for that before going on, and before removing it.
 */
export const waitForStatus = async (
  onboarding: Onboarding,
  expected: Array<string>
): Promise<Onboarding> => {
  const current = await pollUntil(
    () => findOnboarding(onboarding.taxCode, onboarding.id),
    // Not listed can be a read taken mid-change (one query per status): keep polling
    (found) => !!found && expected.includes(found.status),
    90000
  );
  if (!current || !expected.includes(current.status)) {
    throw new Error(
      `onboarding ${onboarding.id} is ${current?.status ?? 'no longer listed'}, ` +
        `expected ${expected.join(' or ')}`
    );
  }
  return current;
};

/**
 * Claims the onboarding the current test has just submitted, so that it is removed after the
 * test, and waits for the backend to process the request.
 */
export const claimOnboarding = async (taxCode: string, productId: string): Promise<Onboarding> => {
  const before = readJson<Baseline>(BASELINE_FILE, {})[taxCode];
  if (!before) {
    throw e2eError('SETUP', `${taxCode} / ${productId} is missing from SUITE_SCENARIOS`);
  }
  const claimed = readLedger().map((onboarding) => onboarding.id);
  const isNew = (onboarding: Onboarding) =>
    onboarding.productId === productId &&
    !before.includes(onboarding.id) &&
    !claimed.includes(onboarding.id);

  // The backend saves the onboarding shortly after the flow shows its outcome page
  const found = await pollUntil(
    async () => (await listOnboardings(taxCode)).filter(isNew),
    (onboardings) => onboardings.length > 0,
    30000
  );
  const ids = [...new Set(found.map((onboarding) => onboarding.id))];
  if (ids.length === 0) {
    throw new Error(`no new onboarding for ${taxCode} / ${productId} on DEV after 30s`);
  }
  if (ids.length > 1) {
    throw e2eError(
      'SETUP',
      `${ids.length} new onboardings for ${taxCode} / ${productId} (${ids.join(', ')}): ` +
        'someone else is onboarding the same party, so none of them is claimed'
    );
  }

  writeJson(LEDGER_FILE, [...readLedger(), { ...found[0], testId: test.info().testId }]);
  return waitForStatus(found[0], ['PENDING', 'TOBEVALIDATED']);
};

/** Call right before uploading the contract: from then on the backend may complete it. */
export const markContractUploaded = (onboarding: Onboarding) =>
  writeJson(
    LEDGER_FILE,
    readLedger().map((claimed) =>
      claimed.id === onboarding.id ? { ...claimed, contractUploaded: true } : claimed
    )
  );

const removeOnboarding = async (claimed: Claimed) => {
  const { id, taxCode } = claimed;
  let current = await findOnboarding(taxCode, id);
  if (current?.status === 'PENDING' && claimed.contractUploaded) {
    // The backend may still be completing it: wait, or it would overwrite the cancellation
    current = await waitForStatus(claimed, ['COMPLETED']).catch(() => current);
  }
  if (current?.status === 'REQUEST') {
    throw new Error('still REQUEST: the backend would overwrite a cancellation');
  }
  if (current?.status === 'COMPLETED') {
    await deleteOnboarding(id);
  } else if (current) {
    await cancelOnboarding(id);
  }

  const left = await pollUntil(
    () => findOnboarding(taxCode, id),
    (found) => !found,
    20000
  );
  if (left) {
    throw new Error(`still ${left.status} after being removed`);
  }
};

/**
 * Removes the claimed onboardings that `belongsTo` selects, and takes them off the ledger.
 * Returns what could not be removed.
 */
export const removeClaimedOnboardings = async (
  belongsTo: (claimed: Claimed) => boolean = () => true
): Promise<Array<string>> => {
  const failures: Array<string> = [];
  for (const claimed of readLedger().filter(belongsTo)) {
    try {
      await removeOnboarding(claimed);
      writeJson(
        LEDGER_FILE,
        readLedger().filter((onboarding) => onboarding.id !== claimed.id)
      );
    } catch (error) {
      failures.push(
        `${claimed.id} (${claimed.taxCode} / ${claimed.productId}): ${(error as Error).message}`
      );
    }
  }
  return failures;
};
