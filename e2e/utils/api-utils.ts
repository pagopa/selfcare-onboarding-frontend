/// <reference types="node" />
/**
 * Calls to the DEV onboarding API, nothing else: which onboardings to call them on is decided in
 * test-onboardings.ts.
 */
import fs from 'fs';
import path from 'path';
import { request } from '@playwright/test';

export const isLocalMode = process.env.VITE_ENV === 'LOCAL_DEV' || process.env.NODE_ENV === 'test';

export const STORAGE_STATE_FILE = path.resolve(__dirname, '../storageState.json');

const ONBOARDING_API_URL = 'https://api.dev.selfcare.pagopa.it/onboarding';
const INTERNAL_API_URL = 'https://api.dev.selfcare.pagopa.it/external/internal/v1';

export const ONBOARDING_STATUSES = ['REQUEST', 'TOBEVALIDATED', 'PENDING', 'COMPLETED'];

export type Onboarding = { id: string; status: string; productId: string; taxCode: string };

/** Tags failures that are not about the product: see "Error categories" in e2e/README.md. */
export const e2eError = (category: 'ACCESS' | 'SETUP' | 'CLEANUP', message: string) =>
  new Error(`[E2E ${category}] ${message}`);

export const apimKey = (): string => {
  const key = process.env.APIM_SUBSCRIPTION_KEY;
  if (!key) {
    throw e2eError(
      'ACCESS',
      'APIM_SUBSCRIPTION_KEY is not set: it is needed to delete onboardings'
    );
  }
  return key;
};

/** The SelfCare token of the test user: saved by global setup on DEV, given by hand locally. */
const sessionToken = (): string => {
  const token = isLocalMode ? process.env.E2E_API_TOKEN : readTokenFromStorageState();
  if (!token) {
    throw e2eError(
      'ACCESS',
      isLocalMode ? 'E2E_API_TOKEN is not set' : 'no SelfCare token saved: the SPID login failed'
    );
  }
  return token;
};

const readTokenFromStorageState = (): string | undefined => {
  if (!fs.existsSync(STORAGE_STATE_FILE)) {
    return undefined;
  }
  const state = JSON.parse(fs.readFileSync(STORAGE_STATE_FILE, 'utf-8'));
  const origin = state.origins?.find(
    (o: { origin: string }) => o.origin === 'https://dev.selfcare.pagopa.it'
  );
  return origin?.localStorage?.find((item: { name: string }) => item.name === 'token')?.value;
};

const send = async (
  method: 'GET' | 'DELETE',
  url: string,
  headers: Record<string, string>
): Promise<string> => {
  const api = await request.newContext();
  try {
    const response = await api.fetch(url, { method, headers });
    const body = await response.text();
    if (response.status() === 401 || response.status() === 403) {
      throw e2eError('ACCESS', `${method} ${url} refused (HTTP ${response.status()})`);
    }
    if (!response.ok()) {
      throw new Error(`${method} ${url} answered HTTP ${response.status()}: ${body.slice(0, 200)}`);
    }
    return body;
  } finally {
    await api.dispose();
  }
};

/** At most 20 results per taxCode+status: the API has no paging. */
const listByStatus = async (taxCode: string, status: string): Promise<Array<Onboarding>> => {
  const url = `${ONBOARDING_API_URL}/v2/institutions/onboardings?taxCode=${taxCode}&status=${status}`;
  const items: Array<{ id: string; productId: string }> = JSON.parse(
    await send('GET', url, { Authorization: `Bearer ${sessionToken()}` })
  );
  return items.map((item) => ({ id: item.id, productId: item.productId, status, taxCode }));
};

export const listOnboardings = async (taxCode: string): Promise<Array<Onboarding>> => {
  const lists = await Promise.all(
    ONBOARDING_STATUSES.map((status) => listByStatus(taxCode, status))
  );
  return lists.flat();
};

export const findOnboarding = async (taxCode: string, id: string) =>
  (await listOnboardings(taxCode)).find((onboarding) => onboarding.id === id);

/** Same call as "annulla la richiesta" on the confirm page; refused for COMPLETED onboardings. */
export const cancelOnboarding = (id: string) =>
  send('DELETE', `${ONBOARDING_API_URL}/v2/tokens/${id}/complete`, {
    Authorization: `Bearer ${sessionToken()}`,
  });

/** Works on COMPLETED onboardings only. */
export const deleteOnboarding = (id: string) =>
  send('DELETE', `${INTERNAL_API_URL}/onboarding/${id}`, {
    'Ocp-Apim-Subscription-Key': apimKey(),
  });
