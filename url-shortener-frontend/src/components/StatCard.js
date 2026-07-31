import { ClickIcon, LinkIcon, TrendIcon } from '@/components/icons';

const ICONS = { link: LinkIcon, click: ClickIcon, trend: TrendIcon };

export default function StatCard({ label, value, hint, icon, mono }) {
  const Icon = ICONS[icon] ?? LinkIcon;

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-slate-900/50 p-5 backdrop-blur-xl transition hover:border-white/20">
      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-indigo-500/10 blur-2xl transition group-hover:bg-indigo-500/20" />
      <div className="relative flex items-start justify-between">
        <div className="min-w-0">
          <p className="text-sm text-slate-400">{label}</p>
          <p
            className={`mt-2 truncate text-3xl font-semibold tracking-tight text-white ${
              mono ? 'font-mono text-2xl' : ''
            }`}
          >
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
        </div>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-indigo-300">
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}
