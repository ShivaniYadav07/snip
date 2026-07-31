'use client';
import { RefreshIcon, SearchIcon, SpinnerIcon, XIcon } from '@/components/icons';

const STATUSES = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'expired', label: 'Expired' }
];

export default function Toolbar({
  search,
  onSearchChange,
  status,
  onStatusChange,
  onRefresh,
  refreshing
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="group relative flex-1">
        <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 transition group-focus-within:text-indigo-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by URL or short code…"
          className="w-full rounded-xl border border-white/10 bg-slate-950/60 py-2.5 pl-10 pr-9 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-400/60 focus:ring-4 focus:ring-indigo-500/10 [&::-webkit-search-cancel-button]:hidden"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-white"
          >
            <XIcon className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <div
          role="tablist"
          className="flex rounded-xl border border-white/10 bg-white/[0.03] p-1"
        >
          {STATUSES.map((item) => (
            <button
              key={item.value}
              role="tab"
              aria-selected={status === item.value}
              onClick={() => onStatusChange(item.value)}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                status === item.value
                  ? 'bg-white/10 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          onClick={onRefresh}
          aria-label="Refresh list"
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
        >
          {refreshing ? (
            <SpinnerIcon className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshIcon className="h-4 w-4" />
          )}
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>
    </div>
  );
}
