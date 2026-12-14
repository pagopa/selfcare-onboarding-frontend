# E2E tests on DEV

Playwright tests that walk the onboarding flows against the real DEV environment
(`https://dev.selfcare.pagopa.it`). They run as a PR check (`.github/workflows/integration_test.yml`).

The suite's tax codes (`utils/onboarding-scenarios.ts`) are reserved for the tests: every run
starts by removing their onboardings, so DEV is clean.

## How a run works

| When | What | Where |
|---|---|---|
| Global setup | SPID login; removes the onboardings of the suite's tax codes (COMPLETED deleted, PENDING/TOBEVALIDATED cancelled); saves what is left (`onboarding-baseline.json`); stops if a pair the suite onboards is still COMPLETED | `utils/global.setup.ts`, `cleanSuiteParties` |
| In a test, after submitting | Claims the onboarding: the only new one for its tax code and product, saved in `onboarding-ledger.json`. Two new ones means someone else is onboarding the same party: the test stops | `claimOnboarding` in `utils/test-onboardings.ts` |
| After each test | Removes the onboardings the test claimed (COMPLETED ones deleted, the others cancelled) and checks they are gone | `utils/fixtures.ts` |
| Global teardown | Tries again what could not be removed, then fails the run if something is left | `utils/global.teardown.ts` |

The backend updates an onboarding's status by itself after the UI is done (REQUEST to PENDING
after the submission, PENDING to COMPLETED after the contract upload, which can take minutes or,
for CED, an approval), and overwrites a cancellation made meanwhile. So a test waits for its
onboarding to leave REQUEST before going on, and the cleanup of an onboarding whose contract was
uploaded waits for COMPLETED and deletes it. If it is still PENDING after 90s it is cancelled: the
backend may complete it later, and the next run's setup deletes it.

The tests check what the UI shows; they do not wait for the backend to complete the onboarding.

All the API calls are in `utils/api-utils.ts`.

## Error categories

Failures that are not about the product start with:

| Prefix | Meaning |
|---|---|
| `[E2E ACCESS]` | Login or credentials: SPID login failed, token or `APIM_SUBSCRIPTION_KEY` missing, API answered 401/403 |
| `[E2E SETUP]` | DEV is not usable: API unreachable, a pair still onboarded after the cleanup, someone else onboarding the same party, pair missing from `onboarding-scenarios.ts` |
| `[E2E CLEANUP]` | An onboarding created by the run is still on DEV |

Anything else is a product failure.

## Writing tests

- Import `test` from `../utils/fixtures`, not from `@playwright/test`.
- A flow that submits an onboarding must claim it: `stepCompleteOnboarding` does it for flows with
  a contract, `stepClaimSubmittedOnboarding` for the others.
- Add the tax code and product of a new test to `utils/onboarding-scenarios.ts`.
- No `waitForTimeout` and no retries: wait for something on the page (an element, a download, an
  enabled button).

## Commands

From the repository root:

| Command | Description |
|---|---|
| `yarn test:e2e` | Run against DEV (needs `APIM_SUBSCRIPTION_KEY`) |
| `yarn test:e2e:local` | Run against the local app (also needs `E2E_API_TOKEN`, a DEV SelfCare token) |

`E2E_SLOWMO=500` slows the browser down to watch a local run.

On CI, runs from all branches wait for each other (`concurrency` in the workflow). When a run fails,
its screenshots and ledger are uploaded as the `e2e-failures` artifact. The traces are not uploaded,
because they contain the session token.

## What the setup cannot remove

- REQUEST onboardings are not cancelled: the backend may still move them on and overwrite the
  cancellation. Like anything else that could not be removed, they are saved in the baseline and
  ignored by the tests.
- If a COMPLETED onboarding cannot be deleted, the setup stops with `[E2E SETUP]` and its id: its
  tests would fail, because DEV refuses to onboard the party again.
