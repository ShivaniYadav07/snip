'use client';
import { useCallback, useEffect, useState } from 'react';
import { auth, urlService } from '@/lib/api';
import UrlForm from '@/components/UrlForm';
import Toolbar from '@/components/Toolbar';
import UrlTable from '@/components/UrlTable';
import Pagination from '@/components/Pagination';
import StatCard from '@/components/StatCard';
import EditUrlModal from '@/components/EditUrlModal';
import DeleteUrlModal from '@/components/DeleteUrlModal';
import QrModal from '@/components/QrModal';
import { AlertIcon, LinkIcon, XIcon } from '@/components/icons';
import { useRouter } from 'next/navigation';

const REDIRECT_ERRORS = {
  expired: 'That link has expired, so we couldn’t take you there.',
  notfound: 'We couldn’t find that short link.',
  offline: 'The API is unreachable, so the redirect failed.'
};

export default function Home() {
  const [urls, setUrls] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({ total: 0, clicks: 0, top: null });

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [qrTarget, setQrTarget] = useState(null);
  const router = useRouter();
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reason = params.get('error');
    if (!reason) return;

    const code = params.get('code'); setNotice(
      `${REDIRECT_ERRORS[reason] ?? 'Something went wrong with that link.'}${code ? ` (/${code})` : ''
      }`
    );
    window.history.replaceState({}, '', window.location.pathname);
  }, []);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 500);
    return () => {
      clearTimeout(timerId)
    }
  }, [search])
  
  const load =useCallback( async ({ silent = false } = {}) => {

    if (silent) {
      setRefreshing(true)
    } else
      setLoading(true);
    setError('')
    try {
      const [list, totals] = await Promise.all([
        urlService.list({ search: debouncedSearch, status, page, limit }),
        urlService.stats()
      ])

      setUrls(list.urls ?? []);
      setTotal(list.total ?? 0);
      setTotalPages(Math.max(list.totalPages ?? 1, 1));
      setStats(totals);
    } catch (error) {
      setError(error.message);
        setUrls([]);
        setTotal(0);
        setTotalPages(1);
    }
    finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [debouncedSearch, status, limit, page])
  
  useEffect(() => {
    load();
  }, [load]);

  function handleDeleted() {
    if (urls.length === 1 && page > 1) setPage(page - 1);
    else load({ silent: true });
  }

  async function handleLogout(){
    await auth.remove();
    router.replace('/login');
  }
  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 left-1/2 h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-indigo-600/30 blur-[120px]" />
        <div className="absolute -left-32 top-40 h-96 w-96 rounded-full bg-fuchsia-600/20 blur-[110px]" />
        <div className="absolute -right-32 top-10 h-96 w-96 rounded-full bg-cyan-500/20 blur-[110px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.07)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      </div>

      {/* ── nav ────────────────────────────────────────────── */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 shadow-lg shadow-indigo-500/30">
            <LinkIcon className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-semibold tracking-tight">
            Snip<span className="text-indigo-400">.</span>
          </span>
        </div>

        <nav className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
          <a className="transition hover:text-white" href="#shorten">Shorten</a>
          <a className="transition hover:text-white" href="#links">My Links</a>
          <a className="transition hover:text-white" href="#stats">Analytics</a>
        </nav>

        <button onClick={handleLogout}>Logout</button>

      </header>

      <main id="shorten" className="mx-auto w-full max-w-6xl px-6 pb-24">
        {/* ── hero ─────────────────────────────────────────── */}
        <section className="pb-12 pt-10 text-center sm:pt-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-300 backdrop-blur">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            Free forever · No sign-up required
          </span>

          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight sm:text-6xl">
            Long links,{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              made tiny
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
            Shorten any URL, brand it with a custom alias, set an expiry date and
            track every single click — all in one place.
          </p>
        </section>

        {/* redirect failures come back here as a banner */}
        {notice && (
          <div className="mx-auto mb-8 flex max-w-3xl items-start gap-3 rounded-2xl border border-amber-400/20 bg-amber-400/[0.07] p-4 text-sm text-amber-100">
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="flex-1">{notice}</span>
            <button
              onClick={() => setNotice('')}
              aria-label="Dismiss"
              className="text-amber-200/60 transition hover:text-amber-100"
            >
              <XIcon className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* ── form ─────────────────────────────────────────── */}
        <section className="mx-auto max-w-3xl">
          <UrlForm onCreated={() => (page === 1 ? load({ silent: true }) : setPage(1))} />
          <p className="mt-4 text-center text-xs text-slate-500">
            By shortening you agree to our terms. Don&apos;t use Snip for spam or
            malicious links.
          </p>
        </section>

        {/* ── stats ────────────────────────────────────────── */}
        <section id="stats" className="mt-16 grid gap-4 sm:grid-cols-3">
          <StatCard label="Total links" value={stats.total} icon="link" />
          <StatCard label="Total clicks" value={stats.clicks} icon="click" />
          <StatCard
            label="Top performer"
            value={stats.top ? `/${stats.top.shortCode}` : '—'}
            hint={stats.top ? `${stats.top.clicks || 0} clicks` : 'No data yet'}
            icon="trend"
            mono
          />
        </section>

        {/* ── links ────────────────────────────────────────── */}
        <section id="links" className="mt-12">
          <div className="mb-5">
            <h2 className="text-2xl font-semibold tracking-tight">Your links</h2>
            <p className="mt-1 text-sm text-slate-400">
              Search, filter, edit or delete any link you&apos;ve created.
            </p>
          </div>

          <div className="mb-4">
            <Toolbar
              search={search}
              onSearchChange={setSearch}
              status={status}
              onStatusChange={(value) => {
                setStatus(value);
                setPage(1);
              }}
              onRefresh={() => load({ silent: true })}
              refreshing={refreshing}
            />
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-rose-400/20 bg-rose-400/[0.07] p-4 text-sm text-rose-200">
              <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/50 backdrop-blur-xl">
            <UrlTable
              urls={urls}
              loading={loading}
              onEdit={setEditing}
              onDelete={setDeleting}
              onShowQr={setQrTarget}
            />

            {total > 0 && (
              <Pagination
                page={page}
                totalPages={totalPages}
                total={total}
                limit={limit}
                onPageChange={(next) => setPage(Math.min(Math.max(next, 1), totalPages))}
                onLimitChange={(next) => {
                  setLimit(next);
                  setPage(1);
                }}
              />
            )}
          </div>
        </section>
      </main>

      {/* ── footer ─────────────────────────────────────────── */}
      <footer className="border-t border-white/5">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-6 py-8 text-sm text-slate-500 sm:flex-row">
          <p>© Snip. Built with Next.js &amp; Tailwind.</p>
          <div className="flex items-center gap-6">
            <a className="transition hover:text-slate-300" href="#shorten">Privacy</a>
            <a className="transition hover:text-slate-300" href="#shorten">Terms</a>
            <a className="transition hover:text-slate-300" href="#shorten">API</a>
          </div>
        </div>
      </footer>

      {editing && (
        <EditUrlModal
          key={editing._id}
          url={editing}
          onClose={() => setEditing(null)}
          onSaved={() => load({ silent: true })}
        />
      )}
      {qrTarget && (
        <QrModal
          key={qrTarget._id}
          url={qrTarget}
          onClose={() => setQrTarget(null)}
        />
      )}
      {deleting && (
        <DeleteUrlModal
          key={deleting._id}
          url={deleting}
          onClose={() => setDeleting(null)}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  );
}
