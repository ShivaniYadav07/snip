import Link from 'next/link';
import { LinkIcon } from '@/components/icons';

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-slate-950 text-slate-100">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 left-1/2 h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-indigo-600/30 blur-[120px]" />
        <div className="absolute -left-32 top-40 h-96 w-96 rounded-full bg-fuchsia-600/20 blur-[110px]" />
        <div className="absolute -right-32 top-10 h-96 w-96 rounded-full bg-cyan-500/20 blur-[110px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.07)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      </div>

      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        {/* prefetch is off on purpose: while signed out the middleware answers
            "/" with a redirect to /login, and Next would cache that answer and
            reuse it for the post-login navigation. */}
        <Link href="/" prefetch={false} className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 shadow-lg shadow-indigo-500/30">
            <LinkIcon className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-semibold tracking-tight">
            Snip<span className="text-indigo-400">.</span>
          </span>
        </Link>
        <Link
          href="/"
          prefetch={false}
          className="text-sm text-slate-400 transition hover:text-white"
        >
          Back to home
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-10">
        <div className="mb-7 text-center">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-2.5 text-sm text-slate-400">{subtitle}</p>
        </div>

        <div className="rounded-3xl bg-gradient-to-b from-white/15 to-white/0 p-[1px] shadow-2xl shadow-indigo-950/50">
          <div className="rounded-3xl bg-slate-900/70 p-6 backdrop-blur-xl sm:p-8">
            {children}
          </div>
        </div>

        {footer && (
          <p className="mt-6 text-center text-sm text-slate-400">{footer}</p>
        )}
      </main>

      <footer className="border-t border-white/5">
        <div className="mx-auto w-full max-w-6xl px-6 py-6 text-center text-sm text-slate-500">
          © Snip. Built with Next.js &amp; Tailwind.
        </div>
      </footer>
    </div>
  );
}
