# E2E tests on DEV

Playwright tests that walk the onboarding flows against the real DEV environment
(`https://dev.selfcare.pagopa.it`). They run as a PR check (`.github/workflows/integration_test.yml`).

DEV is shared, so the suite only removes the onboardings it can prove it created.

## How a run works

| When | What | Where |
|---|---|---|
| Global setup | SPID login; saves the onboardings DEV already has for the suite's tax codes (`onboarding-baseline.json`); stops if a pair the suite onboards is already COMPLETED | `utils/global.setup.ts` |
| In a test, after submitting | Claims the onboarding: the only new one for its tax code and product, saved in `onboarding-ledger.json`. Two new ones means someone else is onboarding the same party: the test stops | `claimOnboarding` in `utils/test-onboardings.ts` |
| After each test | Removes the onboardings the test claimed (COMPLETED ones deleted, the others cancelled) and checks they are gone | `utils/fixtures.ts` |
| Global teardown | Tries again what could not be removed, then fails the run if something is left | `utils/global.teardown.ts` |

The backend updates an onboarding's status by itself a few seconds after the UI is done
(REQUEST to PENDING after the submission, PENDING to COMPLETED after the contract upload), and
overwrites a cancellation made meanwhile. So the suite waits for those statuses (`waitForStatus`)
before going on, and the cleanup of an onboarding whose contract was uploaded waits for COMPLETED
and deletes it instead of cancelling it.

All the API calls are in `utils/api-utils.ts`.

## Error categories

Failures that are not about the product start with:

| Prefix | Meaning |
|---|---|
| `[E2E ACCESS]` | Login or credentials: SPID login failed, token or `APIM_SUBSCRIPTION_KEY` missing, API answered 401/403 |
| `[E2E SETUP]` | DEV is not usable: API unreachable, a pair already onboarded, someone else onboarding the same party, pair missing from `onboarding-scenarios.ts` |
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
| `yarn test:e2e:cleanup:ids <id> ...` | Delete COMPLETED onboardings by id (needs `APIM_SUBSCRIPTION_KEY`) |

`E2E_SLOWMO=500` slows the browser down to watch a local run.

On CI, runs from all branches wait for each other (`concurrency` in the workflow). When a run fails,
its screenshots and ledger are uploaded as the `e2e-failures` artifact. The traces are not uploaded,
because they contain the session token.

## Preflight stops on "already onboarded"

The tests cannot onboard a party that is already onboarded on that product. Usually it is a
leftover of a run whose cleanup failed: its `[E2E CLEANUP]` error lists the ids.

1. Check the ids are test leftovers and nobody is using them.
2. `APIM_SUBSCRIPTION_KEY=... yarn test:e2e:cleanup:ids <id> [<id> ...]`
3. Run the suite again.

PENDING, TOBEVALIDATED and REQUEST leftovers do not stop the suite: they are in the baseline, so
they are ignored.
