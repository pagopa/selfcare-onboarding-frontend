import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../../../locale';
import { fileFromReader } from '../../../utils/formatting-utils';
import { ConfirmRegistrationStep0 } from '../ConfirmRegistrationStep0';

vi.mock('../../../utils/formatting-utils', () => ({
  fileFromReader: vi.fn(),
}));

const contractResponse = (contentDisposition?: string) => ({
  headers: new Headers(contentDisposition ? { 'content-disposition': contentDisposition } : {}),
  blob: () => Promise.resolve({ stream: () => ({ getReader: () => ({}) }) }),
});

type RenderOptions = {
  translationKeyValue?: string;
  fileName?: string;
  contractUpdate?: boolean;
};

const renderStep = ({
  translationKeyValue = 'product',
  fileName,
  contractUpdate,
}: RenderOptions = {}) => {
  const setLoading = vi.fn();
  const forward = vi.fn();
  render(
    <ConfirmRegistrationStep0
      onboardingId="onboarding-1"
      translationKeyValue={translationKeyValue}
      fileName={fileName}
      contractUpdate={contractUpdate}
      productTitle="Piattaforma pagoPA"
      setLoading={setLoading}
      forward={forward}
    />
  );
  return { setLoading, forward };
};

describe('ConfirmRegistrationStep0 download', () => {
  const fetchMock = vi.fn();
  const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    vi.mocked(fileFromReader).mockResolvedValue('blob:contract');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  const downloadedLink = () => clickSpy.mock.contexts[0] as HTMLAnchorElement;

  it('downloads the contract with the file name from the response header', async () => {
    fetchMock.mockResolvedValue(contractResponse('attachment; filename=contract.pdf'));
    const { setLoading } = renderStep();

    fireEvent.click(screen.getByRole('button', { name: 'Scarica l’accordo' }));

    await waitFor(() => expect(setLoading).toHaveBeenLastCalledWith(false));
    expect(fetchMock.mock.calls[0][0]).toContain('/v2/tokens/onboarding-1/contract');
    expect(downloadedLink().download).toBe('contract.pdf');
    expect(downloadedLink().href).toBe('blob:contract');
  });

  it('falls back to the default contract name without content-disposition', async () => {
    fetchMock.mockResolvedValue(contractResponse());
    const { setLoading } = renderStep();

    fireEvent.click(screen.getByRole('button', { name: 'Scarica l’accordo' }));

    await waitFor(() => expect(setLoading).toHaveBeenLastCalledWith(false));
    expect(downloadedLink().download).toBe('Accordo_di_adesione.pdf');
  });

  it('downloads the attachment template using the document name', async () => {
    fetchMock.mockResolvedValue(contractResponse('attachment; filename=ignored.pdf'));
    const { setLoading } = renderStep({ translationKeyValue: 'attachments', fileName: 'addendum' });

    expect(
      screen.getByText('Puoi far firmare l’accordo dal Legale Rappresentante o procuratore.')
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Scarica il documento' }));

    await waitFor(() => expect(setLoading).toHaveBeenLastCalledWith(false));
    expect(fetchMock.mock.calls[0][0]).toContain(
      '/v2/tokens/onboarding-1/template-attachment?attachmentName=addendum'
    );
    expect(downloadedLink().download).toBe('addendum.pdf');
  });

  it('shows the error modal when the request fails', async () => {
    fetchMock.mockRejectedValue(new Error('network'));
    const { setLoading } = renderStep();

    fireEvent.click(screen.getByRole('button', { name: 'Scarica l’accordo' }));

    expect(await screen.findByText('Qualcosa è andato storto')).toBeInTheDocument();
    expect(setLoading).toHaveBeenLastCalledWith(false);
    expect(clickSpy).not.toHaveBeenCalled();
  });

  it('shows the error modal when the file cannot be read', async () => {
    fetchMock.mockResolvedValue(contractResponse());
    vi.mocked(fileFromReader).mockRejectedValue(new Error('read'));
    const { setLoading } = renderStep();

    fireEvent.click(screen.getByRole('button', { name: 'Scarica l’accordo' }));

    expect(await screen.findByText('Qualcosa è andato storto')).toBeInTheDocument();
    expect(setLoading).toHaveBeenLastCalledWith(false);
  });

  it('renders the contract update step and downloads the contract from it', async () => {
    fetchMock.mockResolvedValue(contractResponse());
    const { forward, setLoading } = renderStep({ contractUpdate: true });

    expect(screen.getByText('Scarica il documento da firmare')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Vai al caricamento' }));
    expect(forward).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Scarica il documento' }));
    await waitFor(() => expect(setLoading).toHaveBeenLastCalledWith(false));
    expect(fetchMock.mock.calls[0][0]).toContain('/v2/tokens/onboarding-1/contract');
  });
});

it.each([
  [90, 90],
  [undefined, 30],
])(
  'renders the agreement upload deadline with expirationDays=%s',
  (expirationDays, expectedDays) => {
    render(
      <ConfirmRegistrationStep0
        onboardingId="onboarding-1"
        translationKeyValue="product"
        expirationDays={expirationDays}
        setLoading={vi.fn()}
        forward={vi.fn()}
      />
    );

    expect(screen.getByText(`entro ${expectedDays} giorni.`)).toBeInTheDocument();
  }
);
