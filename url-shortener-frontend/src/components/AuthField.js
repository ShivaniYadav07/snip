'use client';
import { useState } from 'react';
import { EyeIcon, EyeOffIcon } from '@/components/icons';

export default function AuthField({
  id,
  label,
  icon: Icon,
  type = 'text',
  hint,
  error,
  ...props
}) {
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword && revealed ? 'text' : type;

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="block text-sm font-medium text-slate-300">
          {label}
        </label>
        {hint}
      </div>

      <div className="group relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500 transition group-focus-within:text-indigo-400" />
        )}
        <input
          id={id}
          type={inputType}
          className={`w-full rounded-2xl border bg-slate-950/60 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:ring-4 ${
            Icon ? 'pl-12' : 'pl-4'
          } ${isPassword ? 'pr-12' : 'pr-4'} ${
            error
              ? 'border-rose-400/50 focus:border-rose-400/70 focus:ring-rose-500/10'
              : 'border-white/10 focus:border-indigo-400/60 focus:ring-indigo-500/10'
          }`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((value) => !value)}
            aria-label={revealed ? 'Hide password' : 'Show password'}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-500 transition hover:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          >
            {revealed ? (
              <EyeOffIcon className="h-5 w-5" />
            ) : (
              <EyeIcon className="h-5 w-5" />
            )}
          </button>
        )}
      </div>

      {error && <p className="mt-2 text-xs text-rose-300">{error}</p>}
    </div>
  );
}
