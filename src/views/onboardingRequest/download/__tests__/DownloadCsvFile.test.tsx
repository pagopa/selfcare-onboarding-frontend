import { render, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { storageTokenOps } from '@pagopa/selfcare-common-frontend/lib/utils/storage';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HeaderContext, UserContext } from '../../../../lib/context';
import { ENV } from '../../../../utils/env';
import DownloadCsvFile from '../DownloadCsvFile';

vi.mock('@pagopa/selfcare-common-frontend/lib/utils/storage', () => ({
  storageTokenOps: { read: vi.fn() },
}));

const renderDownload = () => {
  const header = {
    enableLogin: true,
    setEnableLogin: vi.fn(),
    subHeaderVisible: true,
    setSubHeaderVisible: vi.fn(),
    onExit: undefined,
    setOnExit: vi.fn(),
  };
  const setRequiredLogin = vi.fn();
  const view = render(
    <HeaderContext.Provider value={header}>
      <UserContext.Provider
        value={{ user: null, setUser: vi.fn(), requiredLogin: false, setRequiredLogin }}
      >
        <MemoryRouter initialEntries={['/onboarding-1/prod-pn']}>
          <Routes>
            <Route path=":onboardingId/:productId" element={<DownloadCsvFile />} />
          </Routes>
        </MemoryRouter>
      </UserContext.Provider>
    </HeaderContext.Provider>
  );
  return { ...view, header, setRequiredLogin };
};

describe('DownloadCsvFile', () => {
  const originalLocation = window.location;
  const assign = vi.fn();
  const fetchMock = vi.fn();
  const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  const createObjectURL = vi.fn(() => 'blob:csv');

  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    Object.defineProperty(window, 'location', {
      value: { ...originalLocation, assign },
      configurable: true,
    });
    Object.defineProperty(window.URL, 'createObjectURL', {
      value: createObjectURL,
      configurable: true,
    });
    vi.stubGlobal('fetch', fetchMock);
    vi.mocked(storageTokenOps.read).mockReturnValue('session-token');
  });

  afterEach(() => {
    Object.defineProperty(window, 'location', { value: originalLocation, configurable: true });
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('downloads the aggregates csv and resets the header on unmount', async () => {
    fetchMock.mockResolvedValue({ ok: true, blob: () => Promise.resolve(new Blob(['a;b'])) });
    const { header, unmount } = renderDownload();

    await waitFor(() => expect(clickSpy).toHaveBeenCalledTimes(1));
    expect(fetchMock).toHaveBeenCalledWith(
      `${ENV.URL_API.ONBOARDING_V2}/v2/tokens/onboarding-1/products/prod-pn/aggregates-csv`,
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({ authorization: 'Bearer session-token' }),
      })
    );
    const link = clickSpy.mock.contexts[0] as HTMLAnchorElement;
    expect(link.href).toBe('blob:csv');
    expect(link.getAttribute('download')).toMatch(/_aggregati\.csv$/);
    expect(link.isConnected).toBe(false);
    expect(header.setSubHeaderVisible).toHaveBeenCalledWith(true);
    expect(header.setEnableLogin).toHaveBeenCalledWith(false);

    unmount();
    expect(header.setOnExit).toHaveBeenCalledWith(undefined);
    expect(header.setEnableLogin).toHaveBeenLastCalledWith(true);
  });

  it('asks to log in again when the session token is missing', () => {
    vi.mocked(storageTokenOps.read).mockReturnValue('');
    const { setRequiredLogin } = renderDownload();

    expect(setRequiredLogin).toHaveBeenCalledWith(true);
    expect(fetchMock).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1000);
    expect(assign).toHaveBeenCalledWith(ENV.URL_FE.LOGOUT);
  });

  it('logs out when the download is unauthorized', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 401 });
    renderDownload();

    await waitFor(() => expect(console.error).toHaveBeenCalledWith('Failed to download the file'));
    vi.advanceTimersByTime(1000);
    expect(assign).toHaveBeenCalledWith(ENV.URL_FE.LOGOUT);
    expect(clickSpy).not.toHaveBeenCalled();
  });

  it('does not download nor log out on other errors', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500 });
    renderDownload();

    await waitFor(() => expect(console.error).toHaveBeenCalledWith('Failed to download the file'));
    vi.advanceTimersByTime(1000);
    expect(assign).not.toHaveBeenCalled();
    expect(clickSpy).not.toHaveBeenCalled();
  });
});
