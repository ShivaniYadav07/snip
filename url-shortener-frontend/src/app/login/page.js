'use client';
import { useState } from 'react';
import Link from 'next/link';
import AuthShell from '@/components/AuthShell';
import AuthField from '@/components/AuthField';
import {
  AlertIcon,
  ArrowRightIcon,
  LockIcon,
  MailIcon,
  SpinnerIcon
} from '@/components/icons';
import { auth } from '@/lib/api';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter()
  function update(field) {
    return (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await auth.get({email, password})
      // The router cached "/" while we were logged out, when the middleware
      // still answered it with a redirect back here. Drop that cache before
      // navigating, or the push resolves to /login and silently does nothing.
      router.refresh()
      router.replace('/')
    } catch (error) {
      setError(error.message)
    } finally{
 setLoading(false);
    }

  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage your links and track every click."
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link
            href="/signup"
            className="font-medium text-indigo-400 underline-offset-4 transition hover:text-indigo-300 hover:underline"
          >
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthField
          id="email"
          label="Email"
          icon={MailIcon}
          type="email"
          name="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          value={email ?? ''}
          onChange={(e) => {setEmail(e.target.value)}}
        />

        <AuthField
          id="password"
          label="Password"
          icon={LockIcon}
          type="password"
          name="password"
          autoComplete="current-password"
          required
          placeholder="••••••••"
          value={password ?? ''}
          onChange={(e)=> {setPassword(e.target.value)}}
          hint={
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-indigo-400 underline-offset-4 transition hover:text-indigo-300 hover:underline"
            >
              Forgot password?
            </Link>
          }
        />

        {/* <label className="flex cursor-pointer select-none items-center gap-2.5 pt-1 text-sm text-slate-400">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-4 w-4 rounded border-white/20 bg-slate-950/60 text-indigo-500 accent-indigo-500 focus:ring-2 focus:ring-indigo-500/40"
          />
          Keep me signed in
        </label> */}

        <button
          type="submit"
          disabled={loading}
          className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:shadow-xl hover:shadow-indigo-500/40 focus:outline-none focus:ring-4 focus:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <SpinnerIcon className="h-5 w-5 animate-spin" />
              Signing in…
            </>
          ) : (
            <>
              Sign in
              <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </>
          )}
        </button>

        {error && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-rose-400/20 bg-rose-400/[0.07] p-4 text-sm text-rose-200">
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </form>
    </AuthShell>
  );
}
