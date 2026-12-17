# selfcare-onboarding-frontend

`selfcare-onboarding-frontend` is the [SelfCare](https://selfcare.pagopa.it/auth/login) onboarding flow which allows public administration and private individuals to subscribe to PagoPA products and access the reserved area.

## Prerequisites

- `Node.js 24` (see `.nvmrc`)
- `yarn 1` (classic)

## Frontend local development

1. **Install dependencies** (from the root folder):

```bash
yarn install
```

2. **Run the web app**:

```bash
yarn start
```

### Local run with Mockoon

`yarn start` runs the app against local mocked APIs (no DEV backend needed): it starts Mockoon on
http://localhost:3001 (`yarn mock:start`, reloads on file changes) and Vite with the API URLs
from `.env.mockoon` (`yarn start:mockoon`). `Ctrl+C` stops both. The two commands can also be
run in separate terminals.

`yarn start:in-app-mocks` starts Vite with the old in-app mocks (`VITE_MOCK_API=true` from
`.env.development.local`): it is kept only for `yarn test:e2e:local:full`.

Routes live in `mocks/onboarding.json` and can be edited with the
Mockoon desktop app or by hand. Use synthetic data only. Mockoon is for local development:
Vitest and Playwright don't use it.

The data buckets are generated from the unit test mocks in `src/lib/__mocks__`: after changing
them, run `yarn mock:sync` instead of editing the `data` section by hand. The routes follow the
same logic as `src/lib/__mocks__/mockApiRequests.ts`, so the same test data works in both:

| Flow | URL | Test data |
|---|---|---|
| Product | `/onboarding/prod-pagopa` | SDI code `A1B2C3` (SFE tax code `87654321098`); party tax code `00112233445` is not found |
| Premium | `/onboarding/prod-io/prod-io-premium` | Parties from `mockedBaseParties` (`mockedBasePspParties` for `prod-dashboard-psp`) |
| User | `/onboarding/user` | Products from `addUserFlowProducts`; adding a user to `prod-io` returns 400 |
| Request | `/onboarding/confirm?jwt=<token>`, `/onboarding/cancel?jwt=<token>` | Token `pendingRequest`, `expired`, `alreadyApproved`, `alreadyRejected`, `error`, `genericError` or `notAllowed` |

Close the Mockoon desktop app before running `yarn mock:sync`: if it has `mocks/onboarding.json`
open, it can overwrite the file with its own copy when it saves.

## Available scripts

| Command | Description |
|---|---|
| `yarn start` | Start Mockoon and the dev server against it |
| `yarn start:in-app-mocks` | Start the dev server with the in-app mocks (`VITE_MOCK_API=true`) |
| `yarn build` | Type-check and build for production |
| `yarn test` | Run unit tests with Vitest |
| `yarn test:coverage` | Run unit tests with coverage report |
| `yarn test:e2e:local` | Run E2E tests against a running local instance |
| `yarn test:e2e:local:full` | Start dev server and run E2E tests |
| `yarn lint` | Lint TypeScript/TSX files |
| `yarn lint-autofix` | Lint and auto-fix TypeScript/TSX files |
| `yarn prettify` | Format all TypeScript/TSX files with Prettier |
| `yarn mock:start` | Start the Mockoon mock server on port 3001 |
| `yarn mock:sync` | Copy the unit test mocks into the Mockoon data buckets |
| `yarn start:mockoon` | Start only the dev server against an already running Mockoon |

## Stack

- **Build tool**: [Vite](https://vitejs.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **UI framework**: [React 18](https://react.dev/)
- **Base components**: [MUI Material-UI v5](https://mui.com/material-ui/)
- **PagoPA components**: [MUI Italia](https://main--633c31eff9fe385398ada426.chromatic.com/)
- **Routing**: [React Router DOM](https://reactrouter.com/web)
- **HTTP client**: [Axios](https://axios-http.com)
- **Unit testing**: [Vitest](https://vitest.dev/) + [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- **E2E testing**: [Playwright](https://playwright.dev/)
