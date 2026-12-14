/// <reference types="node" />
import { BrowserContext, chromium, Page } from '@playwright/test';

import { apimKey, e2eError, isLocalMode, Onboarding, STORAGE_STATE_FILE } from './api-utils';
import { SUITE_SCENARIOS } from './onboarding-scenarios';
import { saveBaseline } from './test-onboardings';

/**
 * Refuses the OneTrust banner instead of accepting it, and checks it took.
 *
 * Refusing keeps the Qualtrics satisfaction survey away: it belongs to cookie group C0002, which
 * triggerQualtricsIntercept checks before running. Accepting means the survey pops up over the
 * success page partway through the suite.
 *
 * The banner has to be actively dismissed, not just left alone: while it is up OneTrust covers the
 * page with `.onetrust-pc-dark-filter`, which swallows every click the tests make.
 */
const refuseCookies = async (page: Page, context: BrowserContext) => {
  // "Rifiuta tutti" carries no id on this banner, only the OneTrust class
  const refuseButton = page.locator('.ot-pc-refuse-all-handler, #onetrust-reject-all-handler');

  try {
    await refuseButton.first().click({ timeout: 8000 });
    // OneTrust writes its cookie right after the click
    await page.waitForFunction(() => document.cookie.includes('OptanonConsent'), null, {
      timeout: 5000,
    });
  } catch {
    console.log('GLOBAL SETUP: i️ No cookie banner to refuse');
  }

  const consent = (await context.cookies()).find((cookie) => cookie.name === 'OptanonConsent');

  if (!consent) {
    console.error(
      'GLOBAL SETUP: ⚠️ no OptanonConsent cookie - the banner will reappear during the tests and ' +
        'its overlay will swallow clicks'
    );
  } else if (decodeURIComponent(consent.value).includes('C0002:1')) {
    console.error(
      'GLOBAL SETUP: ⚠️ analytics cookies accepted - the Qualtrics survey will pop up over the ' +
        'success pages'
    );
  } else {
    console.log('GLOBAL SETUP: ✅ Cookies refused (C0002 denied, Qualtrics survey off)');
  }
};

const spidLogin = async (page: Page) => {
  await page.goto('https://dev.selfcare.pagopa.it', { timeout: 60000 });

  const spidButton = page.getByRole('button', { name: 'Entra con SPID' });
  await spidButton.click({ timeout: 20000 });

  await page.waitForURL('**/uat.oneid.pagopa.it/**', { timeout: 30000 });
  console.log(`GLOBAL SETUP: ✅ Reached OneID`);

  await page.click('[data-testid="idp-button-https://idp.uat.oneid.pagopa.it"]');

  await page.locator('#username').fill('s.palpatine', { timeout: 30000 });
  await page.locator('input[name="password"], input[type="password"]').fill('test');

  const submitButton = page
    .locator(
      'button[type="submit"], button:has-text("Entra"), button:has-text("Login"), button:has-text("Accedi")'
    )
    .first();

  await Promise.all([
    page.waitForURL((url) => !url.toString().includes('/login'), { timeout: 30000 }),
    submitButton.click(),
  ]);

  await page.click('.mdc-button--unelevated > .mdc-button__ripple');

  await page.waitForURL('**/dashboard/**', {
    timeout: 60000,
    waitUntil: 'domcontentloaded',
  });

  console.log(`GLOBAL SETUP: ✅ SPID login completed`);
};

const isSuiteScenario = (onboarding: Onboarding) =>
  SUITE_SCENARIOS.some(
    (scenario) =>
      scenario.taxCode === onboarding.taxCode && scenario.productId === onboarding.productId
  );

/**
 * Saves what is on DEV before the run, and stops if a party the suite onboards is already
 * onboarded on that product: DEV would refuse the new onboarding and the test would fail.
 */
const preflight = async () => {
  const existing = await saveBaseline().catch((error: Error) => {
    throw error.message.startsWith('[E2E')
      ? error
      : e2eError('SETUP', `cannot read the onboardings on DEV: ${error.message}`);
  });

  const alreadyOnboarded = existing.filter(
    (onboarding) => onboarding.status === 'COMPLETED' && isSuiteScenario(onboarding)
  );
  if (alreadyOnboarded.length > 0) {
    throw e2eError(
      'SETUP',
      'already onboarded on DEV, so their tests cannot run:\n  - ' +
        alreadyOnboarded.map((o) => `${o.taxCode} / ${o.productId}: ${o.id}`).join('\n  - ') +
        '\nIf they are test leftovers, remove them with `yarn test:e2e:cleanup:ids <id> ...` ' +
        '(see e2e/README.md).'
    );
  }
  console.log('GLOBAL SETUP: ✅ Preflight passed');
};

async function globalSetup() {
  console.log(`GLOBAL SETUP: Starting in ${isLocalMode ? 'LOCAL/TEST' : 'DEV'} mode`);

  // Checked before logging in: without it the run could not delete what it creates
  apimKey();

  const browser = await chromium.launch({
    headless: process.env.CI ? true : false,
  });

  try {
    const context = await browser.newContext({
      locale: 'it-IT',
      viewport: { width: 1280, height: 720 },
    });
    const page = await context.newPage();
    page.setDefaultTimeout(60000);
    page.setDefaultNavigationTimeout(60000);

    if (isLocalMode) {
      await page.goto('http://localhost:3000/onboarding', { timeout: 60000 });
      await refuseCookies(page, context);
      console.log(`GLOBAL SETUP: ✅ Mock login completed`);
    } else {
      await spidLogin(page).catch((error: Error) => {
        throw e2eError('ACCESS', `SPID login failed: ${error.message}`);
      });
      // Only now: before the login the root redirects to OneID, so the click races the redirect
      await refuseCookies(page, context);
    }

    await context.storageState({ path: STORAGE_STATE_FILE });
  } finally {
    await browser.close();
  }

  await preflight();
  console.log(`GLOBAL SETUP: ✅ Setup completed successfully`);
}

export default globalSetup;
