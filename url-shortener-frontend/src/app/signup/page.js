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
  SpinnerIcon,
  UserIcon
} from '@/components/icons';
import { auth } from '@/lib/api';
import { useRouter } from 'next/navigation';

const STRENGTH = [
  { label: 'Too short', bar: 'bg-rose-500', text: 'text-rose-300' },
  { label: 'Weak', bar: 'bg-rose-500', text: 'text-rose-300' },
  { label: 'Fair', bar: 'bg-amber-400', text: 'text-amber-300' },
  { label: 'Good', bar: 'bg-lime-400', text: 'text-lime-300' },
  { label: 'Strong', bar: 'bg-emerald-400', text: 'text-emerald-300' }
];

function scorePassword(value) {
  if (!value) return -1;
  let score = 0;
  if (value.length >= 8) score += 1;
  if (value.length >= 12) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/\d/.test(value) && /[^A-Za-z0-9]/.test(value)) score += 1;
  return score;
}

export default function SignupPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter()

  const score = scorePassword(form.password);
  const strength = score >= 0 ? STRENGTH[score] : null;
 
  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    // TODO: call the signup API here, then redirect.
    try {
      const register = await auth.create({name, email, password})
      setName(register.name);
      setEmail(register.email);
      setPassword(register.password);
      router.push('/')

    } catch (error) {
      setError(error.message)
    }
    finally{
setLoading(false);
    }

  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Custom aliases, expiry dates and click analytics — all in one place."
      footer={
        <>
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-medium text-indigo-400 underline-offset-4 transition hover:text-indigo-300 hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthField
          id="name"
          label="Full name"
          icon={UserIcon}
          name="name"
          autoComplete="name"
          required
          placeholder="Ada Lovelace"
          value={name ?? ''}
          onChange={(e)=> {setName(e.target.value)}}
        />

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
          onChange={(e)=>{setEmail(e.target.value)}}
        />

        <div>
          <AuthField
            id="password"
            label="Password"
            icon={LockIcon}
            type="password"
            name="password"
            autoComplete="new-password"
            required
            minLength={8}
            placeholder="At least 8 characters"
            value={password ?? ''}
            onChange={(e)=>{setPassword(e.target.value)}}
          />

          {strength && (
            <div className="mt-2.5 flex items-center gap-3">
              <div className="flex flex-1 gap-1.5">
                {[0, 1, 2, 3].map((index) => (
                  <span
                    key={index}
                    className={`h-1 flex-1 rounded-full transition ${
                      index < score ? strength.bar : 'bg-white/10'
                    }`}
                  />
                ))}
              </div>
              <span className={`text-xs font-medium ${strength.text}`}>
                {strength.label}
              </span>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:shadow-xl hover:shadow-indigo-500/40 focus:outline-none focus:ring-4 focus:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <SpinnerIcon className="h-5 w-5 animate-spin" />
              Creating account…
            </>
          ) : (
            <>
              Create account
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
