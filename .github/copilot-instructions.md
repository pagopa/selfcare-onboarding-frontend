# Copilot instructions

SelfCare onboarding flow (PagoPA): React 18 + TypeScript SPA built with Vite, MUI v5 and `@pagopa/mui-italia`. Node >= 24, yarn 1 (classic).

## Commands

- `yarn start` – Mockoon (port 3001) + dev server against it; `yarn start:in-app-mocks` – dev server with `VITE_MOCK_API=true` (kept for `test:e2e:local:full`)
- `yarn build` – runs `generate`, `tsc`, then `vite build`
- `yarn generate` – regenerates API clients into `src/api/generated/*` from `openApi/*.json` (do not edit generated files; adjust `openApi/scripts/*` fix scripts instead)
- `yarn test` – Vitest (jsdom); single file: `yarn vitest run src/path/to/file.test.tsx`
- `yarn test:coverage`, `yarn test:e2e:local` (Playwright in `e2e/`)
  - Coverage measures every file in `src/**` (tested or not), excluding tests, mocks, test helpers, generated clients, locales, type declarations and the browser bootstrap (`vitest.config.mts`); CI fails below 80% lines/branches.
  - CI (`code_review.yaml`) sends `coverage/lcov.info` to SonarCloud (`sonar-project.properties`, whose exclusions must stay aligned with Vitest) and fails if the quality gate (80% overall coverage) fails.
- `yarn lint` / `yarn lint-autofix`, `yarn prettify`

## Architecture

- `src/api` – Axios clients (`OnboardingApiClient`, `PartyRegistryProxyApiClient`) wrapping generated io-ts clients; `__mocks__` for tests.
- `src/services` – one module per domain call group (institution, billing, documents, onboarding submit…) used by views/hooks.
- `src/views/onboarding{Product,Premium,Request,User}` – top-level flows; `src/components` – shared UI (steps, forms, modals, layout).
- `src/redux` – Redux Toolkit store; `src/hooks`, `src/lib` (context, error/api utils), `src/utils` (constants, validation, formatting), `src/model` (types).
- `src/locale` – i18next translations (`it`, `en`, `fr`, `de`, `sl`); every user-facing string must go through `t()` and be added to all locales.
- Shared auth/session/error handling comes from `@pagopa/selfcare-common-frontend`.

## Onboarding flow and routing

- Routes are declared in `ROUTES` (`src/utils/constants.ts`) as `{ PATH, COMPONENT, PREFIX_MATCH? }` and rendered by `src/components/layout/Main.tsx` (React Router v7 `Routes`; `PREFIX_MATCH` appends `/*` to the path). Flows: `ONBOARDING_PRODUCT`, `ONBOARDING_PREMIUM`, `ONBOARDING_USER`, `ONBOARDING_REQUEST`.
- Each flow is a sequence of steps; shared steps live in `src/components/steps` (`StepInstitutionType`, `StepSearchParty`, `StepOnboardingFormData`, `StepAddManager`, `StepOnboardingData`). Flow state is carried through history state (`useHistoryState`) and `UserContext` (`src/lib/context.ts`).
- Product IDs are in `PRODUCT_IDS`; institution-type logic is in `src/utils/institutionTypeUtils.ts`.
- `ONBOARDING_PRODUCT` wizard state lives in a single reducer, not in `useState`:
  - `src/views/onboardingProduct/state/`:
    - `onboardingSteps.ts`: named steps (`OnboardingStepName`);
    - `onboardingTransitions.ts`: pure `(ctx) => Transition` functions (`goTo`, `openExitModal`, `redirect`, `submit`);
    - `onboardingProductReducer.ts`: state and actions;
    - pure derivations: `flowContext`, `selectFilterCategories`, `normalizeUsers`.
  - `useOnboardingProductWizard` exposes `state`, `dispatch`, refs and `SetStateAction`-compatible setters for services.
  - `components/forwards|backwards/*Functions.ts` take `{ state, dispatch, ctx, effects }` and only dispatch actions or run transitions.
  - To change navigation:
    - edit or add a transition and its test in `state/__tests__/onboardingTransitions.test.ts`;
    - never navigate by step index;
    - keep the current-step memo on `[activeStep, selectedProduct]`.
  - Characterization tests in `__tests__/OnboardingProduct.navigation.test.tsx` lock the end-to-end behavior.

## Environment and mocks

- Config comes from `.env`, `.env.development.local` and `.env.test.local`, read via `import.meta.env` (typed in `src/vite-env.d.ts`) and exposed through `ENV` in `src/utils/env.ts`. Add new `VITE_*` variables to `vite-env.d.ts` and `.env`.
- `VITE_MOCK_API=true` enables mock behavior (`isMockEnvironment()`); API mocks for tests are in `src/api/__mocks__` and `src/lib/__mocks__`.
- Local run against Mockoon: `yarn start` runs `yarn mock:start` (port 3001, routes in `mocks/onboarding.json`) and `yarn start:mockoon` (`.env.mockoon` overrides API URLs) together. Mockoon data buckets come from `src/lib/__mocks__` via `yarn mock:sync`. Keep the `Access-Control-Allow-*` headers in the environment `headers`, because `cors: true` only answers preflights.
- `yarn generate` must be run before type-check/tests; generated clients are gitignored.

## Conventions

- Prettier: 100 cols, semicolons, single quotes, trailing commas `es5`.
- ESLint flat config (`eslint.config.mjs`) includes sonarjs, functional and react-hooks rules; keep lint clean.
  - `any` is forbidden (`no-explicit-any` is an error) and unused `eslint-disable` directives are errors.
  - Tests in `__tests__` are linted only for `complexity` and `sonarjs/cognitive-complexity`.
  - Never silence complexity rules with `eslint-disable`; split the code into helpers.
- Functional components with hooks; Formik for forms; fp-ts/io-ts for decoding API responses.
- Tests live in `__tests__` folders next to the code, using Vitest + React Testing Library; globals are enabled and setup is in `src/setupTests.ts`. Tests are CPU-heavy, so keep them deterministic and avoid unnecessary long flows.
- Environment config is in `.env*` files and `src/utils/env.ts`; never commit secrets.
