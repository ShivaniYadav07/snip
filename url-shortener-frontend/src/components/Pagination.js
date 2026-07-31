'use client';
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/icons';

function pageWindow(current, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages = new Set([1, totalPages, current, current - 1, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);

  const withGaps = [];
  sorted.forEach((page, i) => {
    if (i > 0 && page - sorted[i - 1] > 1) withGaps.push('…');
    withGaps.push(page);
  });

  return withGaps;
}

export default function Pagination({ page, totalPages, total, limit, onPageChange, onLimitChange }) {
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 bg-white/[0.02] px-5 py-4 sm:flex-row">
      <p className="text-sm text-slate-400">
        Showing <span className="font-medium text-slate-200">{from}</span>–
        <span className="font-medium text-slate-200">{to}</span> of{' '}
        <span className="font-medium text-slate-200">{total}</span> links
      </p>

      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2 text-sm text-slate-400">
          Per page
          <select
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            className="rounded-lg border border-white/10 bg-slate-950/60 px-2 py-1.5 text-sm text-slate-200 outline-none transition focus:border-indigo-400/60"
          >
            {[5, 10, 25, 50].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-center gap-1">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            aria-label="Previous page"
            className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 transition hover:border-white/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </button>

          {pageWindow(page, Math.max(totalPages, 1)).map((item, i) =>
            item === '…' ? (
              <span key={`gap-${i}`} className="px-1.5 text-sm text-slate-600">
                …
              </span>
            ) : (
              <button
                key={item}
                onClick={() => onPageChange(item)}
                aria-current={item === page ? 'page' : undefined}
                className={`min-w-8 rounded-lg px-2.5 py-1.5 text-sm font-medium transition ${item === page
                    ? 'bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white shadow-sm shadow-indigo-500/30'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                  }`}
              >
                {item}
              </button>
            )
          )}

          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            aria-label="Next page"
            className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 transition hover:border-white/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRightIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
