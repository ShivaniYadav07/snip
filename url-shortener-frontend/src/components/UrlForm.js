'use client';
import { useState } from 'react';
import { urlService, shortLinkFor } from '@/lib/api';
import CopyButton from '@/components/CopyButton';
import {
  AlertIcon,
  ArrowRightIcon,
  CheckIcon,
  LinkIcon,
  SpinnerIcon
} from '@/components/icons';

export default function UrlForm({ onCreated }) {
  const [originalUrl, setOriginalUrl] = useState('');
  const [customAlias, setCustomAlias] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);

    try {
      const data = await urlService.create({
        originalUrl: originalUrl.trim(),
        customAlias: customAlias.trim(),
        expiryDate: expiryDate || undefined
      });

      setResult(data);
      setOriginalUrl('');
      setCustomAlias('');
      setExpiryDate('');
      onCreated?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const shortUrl = result?.shortCode ? shortLinkFor(result.shortCode) : null;

  return (
    <div className="rounded-3xl bg-gradient-to-b from-white/15 to-white/0 p-[1px] shadow-2xl shadow-indigo-950/50">
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl bg-slate-900/70 p-6 backdrop-blur-xl sm:p-8"
      >
        <label htmlFor="originalUrl" className="mb-2 block text-sm font-medium text-slate-300">
          Paste your long URL
        </label>
        <div className="group relative">
          <LinkIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500 transition group-focus-within:text-indigo-400" />
          <input
            id="originalUrl"
            type="url"
            required
            placeholder="https://example.com/a/very/long/link?with=params"
            value={originalUrl}
            onChange={(e) => setOriginalUrl(e.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-slate-950/60 py-4 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-400/60 focus:ring-4 focus:ring-indigo-500/10 sm:text-base"
          />
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="customAlias" className="mb-2 block text-sm font-medium text-slate-300">
              Custom alias <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <div className="flex items-stretch overflow-hidden rounded-2xl border border-white/10 bg-slate-950/60 transition focus-within:border-indigo-400/60 focus-within:ring-4 focus-within:ring-indigo-500/10">
              <span className="grid place-items-center border-r border-white/10 bg-white/[0.03] px-3.5 text-sm text-slate-500">
                /
              </span>
              <input
                id="customAlias"
                type="text"
                placeholder="my-link"
                value={customAlias}
                onChange={(e) => setCustomAlias(e.target.value)}
                className="w-full bg-transparent px-3.5 py-4 text-sm text-white outline-none placeholder:text-slate-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="expiryDate" className="mb-2 block text-sm font-medium text-slate-300">
              Expires on <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <input
              id="expiryDate"
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-4 text-sm text-white outline-none transition [color-scheme:dark] focus:border-indigo-400/60 focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="group mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:shadow-xl hover:shadow-indigo-500/40 focus:outline-none focus:ring-4 focus:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
        >
          {loading ? (
            <>
              <SpinnerIcon className="h-5 w-5 animate-spin" />
              Shortening…
            </>
          ) : (
            <>
              Shorten URL
              <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </>
          )}
        </button>

        {error && (
          <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-400/20 bg-rose-400/[0.07] p-4 text-sm text-rose-200">
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {shortUrl && (
          <div className="mt-6 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.07] p-4 sm:p-5">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-emerald-300">
              <CheckIcon className="h-4 w-4" />
              {result.duplicate
                ? 'You already shortened this link — reusing it'
                : 'Your short link is ready'}
            </div>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href={shortUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 truncate font-mono text-base font-medium text-white underline-offset-4 hover:underline"
              >
                {shortUrl}
              </a>
              <CopyButton
                value={shortUrl}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-200"
              />
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
