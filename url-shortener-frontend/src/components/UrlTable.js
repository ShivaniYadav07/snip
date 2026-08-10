'use client';
import { shortLinkFor } from '@/lib/api';
import { formatDate, hostOf, isExpired } from '@/lib/format';
import CopyButton from '@/components/CopyButton';
import {
  ClockIcon,
  LinkIcon,
  PencilIcon,
  QrIcon,
  TrashIcon,
  TrendIcon
} from '@/components/icons';

export default function UrlTable({ urls, loading, onEdit, onDelete, onShowQr }) {
  if (loading) return <TableSkeleton />;

  if (urls.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 px-6 py-20 text-center">
        <div className="grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/5">
          <LinkIcon className="h-6 w-6 text-slate-400" />
        </div>
        <p className="font-medium text-slate-300">No links found</p>
        <p className="max-w-xs text-sm text-slate-500">
          Shorten a URL above, or try a different search or filter.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-white/10 bg-white/[0.03] text-xs uppercase tracking-wider text-slate-400">
            <th className="px-6 py-4 font-medium">Original URL</th>
            <th className="px-6 py-4 font-medium">Short link</th>
            <th className="px-6 py-4 font-medium">Clicks</th>
            <th className="px-6 py-4 font-medium">Created</th>
            <th className="px-6 py-4 font-medium">Status</th>
            <th className="px-6 py-4 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {urls.map((url) => {
            const short = shortLinkFor(url.shortCode);
            const expired = isExpired(url.expiryDate);

            return (
              <tr key={url._id} className="group transition hover:bg-white/[0.04]">
                <td className="max-w-xs px-6 py-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-indigo-500/20 to-fuchsia-500/20 text-xs font-semibold uppercase text-indigo-300 ring-1 ring-inset ring-white/10">
                      {hostOf(url.originalUrl).charAt(0)}
                    </span>
                    <div className="min-w-0">
                      <a
                        href={url.originalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="block truncate font-medium text-slate-200 underline-offset-4 hover:underline"
                      >
                        {hostOf(url.originalUrl)}
                      </a>
                      <p className="truncate text-xs text-slate-500">{url.originalUrl}</p>
                    </div>
                  </div>
                </td>

                <td className="px-6 py-4">
                  <a
                    href={short}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-indigo-300 underline-offset-4 transition hover:text-indigo-200 hover:underline"
                  >
                    /{url.shortCode}
                  </a>
                </td>

                <td className="px-6 py-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-inset ring-emerald-400/20">
                    <TrendIcon className="h-3 w-3" />
                    {url.clicks ?? 0}
                  </span>
                </td>

                <td className="whitespace-nowrap px-6 py-4 text-slate-400">
                  {formatDate(url.createdAt)}
                </td>

                <td className="whitespace-nowrap px-6 py-4">
                  {expired ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-400/10 px-2.5 py-1 text-xs font-medium text-rose-300 ring-1 ring-inset ring-rose-400/20">
                      <ClockIcon className="h-3 w-3" />
                      Expired
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-300 ring-1 ring-inset ring-white/10">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      {url.expiryDate ? `Until ${formatDate(url.expiryDate)}` : 'Active'}
                    </span>
                  )}
                </td>

                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-1.5 opacity-0 transition focus-within:opacity-100 group-hover:opacity-100">
                    <CopyButton
                      value={short}
                      iconClassName="h-3.5 w-3.5"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-white/20 hover:text-white"
                    />
                    <button
                      onClick={() => onShowQr(url)}
                      aria-label={`Show QR code for /${url.shortCode}`}
                      className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 transition hover:border-white/20 hover:text-white"
                    >
                      <QrIcon className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => onEdit(url)}
                      aria-label={`Edit /${url.shortCode}`}
                      className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 transition hover:border-white/20 hover:text-white"
                    >
                      <PencilIcon className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => onDelete(url)}
                      aria-label={`Delete /${url.shortCode}`}
                      className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 transition hover:border-rose-400/40 hover:bg-rose-500/10 hover:text-rose-300"
                    >
                      <TrashIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className="divide-y divide-white/5">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-6 py-5">
          <div className="h-8 w-8 shrink-0 animate-pulse rounded-lg bg-white/10" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-1/3 animate-pulse rounded bg-white/10" />
            <div className="h-2.5 w-2/3 animate-pulse rounded bg-white/5" />
          </div>
          <div className="hidden h-3 w-20 animate-pulse rounded bg-white/10 sm:block" />
          <div className="hidden h-6 w-12 animate-pulse rounded-full bg-white/10 sm:block" />
        </div>
      ))}
    </div>
  );
}
