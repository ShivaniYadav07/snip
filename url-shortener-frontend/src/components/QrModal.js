'use client';
import { useEffect, useState } from 'react';
import Modal from '@/components/Modal';
import CopyButton from '@/components/CopyButton';
import { urlService, shortLinkFor, qrDownloadUrl } from '@/lib/api';
import { AlertIcon, DownloadIcon, SpinnerIcon } from '@/components/icons';

export default function QrModal({ url, onClose }) {
  const [dataUrl, setDataUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const short = shortLinkFor(url.shortCode);

  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      setLoading(true);
      setError('');
      try {
        const data = await urlService.qr(url.shortCode, {
          size: 320,
          signal: controller.signal
        });
        setDataUrl(data.dataUrl);
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();

    return () => controller.abort();
  }, [url.shortCode]);

  return (
    <Modal
      title="QR code"
      description={`Scan to open /${url.shortCode}`}
      onClose={onClose}
    >
      <div className="flex flex-col items-center gap-5">
        <div className="grid h-[280px] w-[280px] place-items-center overflow-hidden rounded-2xl border border-white/10 bg-white p-3">
          {loading && <SpinnerIcon className="h-8 w-8 animate-spin text-slate-400" />}

          {!loading && error && (
            <div className="flex flex-col items-center gap-2 px-4 text-center text-sm text-rose-500">
              <AlertIcon className="h-5 w-5" />
              <span>{error}</span>
            </div>
          )}

          {!loading && !error && dataUrl && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={dataUrl}
              alt={`QR code for ${short}`}
              className="h-full w-full object-contain"
            />
          )}
        </div>

        <p className="break-all text-center font-mono text-sm text-slate-300">{short}</p>

        <div className="flex w-full flex-col gap-2.5 sm:flex-row">
          <CopyButton
            value={short}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-white/20 hover:text-white"
          />
          <a
            href={qrDownloadUrl(url.shortCode)}
            download={`${url.shortCode}-qr.png`}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:shadow-xl hover:shadow-indigo-500/40"
          >
            <DownloadIcon className="h-4 w-4" />
            Download PNG
          </a>
        </div>
      </div>
    </Modal>
  );
}
