import { resolve } from 'path';
import { defineConfig } from 'vitest/config';
import svgr from 'vite-plugin-svgr';

export default defineConfig({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  plugins: [svgr() as any],
  resolve: {
    alias: {
      i18next: resolve('node_modules/i18next/dist/esm/i18next.js'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.ts'],
    exclude: ['**/node_modules/**', '**/e2e/**'],
    testTimeout: 30000,
    hookTimeout: 15000,
    // jsdom + MUI suites are CPU-heavy: one worker per core starves them and makes the long onboarding flows time out
    maxWorkers: '50%',
    server: {
      deps: {
        inline: ['@pagopa/selfcare-common-frontend', '@pagopa/mui-italia'],
      },
    },
    deps: {
      optimizer: {
        client: {
          enabled: true,
          include: [
            'react',
            'react-dom',
            'react-dom/client',
            'react/jsx-runtime',
            'react/jsx-dev-runtime',
            '@emotion/react',
            '@emotion/styled',
            '@mui/material',
            '@mui/icons-material',
          ],
        },
      },
    },
    coverage: {
      provider: 'v8',
      // Every application source counts, including files no test imports yet
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        // Tests, their setup, helpers and mocks
        'src/**/__tests__/**',
        'src/**/*.test.{ts,tsx}',
        'src/**/__mocks__/**',
        'src/setupTests.ts',
        'src/utils/test/**',
        // Generated API clients (openApi/generated-* is outside src)
        'src/api/generated/**',
        // Type declarations and data-only translations
        'src/**/*.d.ts',
        'src/locale/{it,en,fr,de,sl}.ts',
        // Browser bootstrap and performance tooling
        'src/index.tsx',
        'src/reportWebVitals.ts',
      ],
      // Type-only files (e.g. most of src/model) have no statements: hide them instead of listing them at 0%
      // lcov is read by SonarCloud (sonar-project.properties)
      reporter: [
        ['text', { skipEmpty: true }],
        ['html', { skipEmpty: true }],
        'clover',
        'json',
        'lcov',
      ],
      thresholds: {
        lines: 80,
        branches: 80,
      },
    },
  },
});
