import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Terminal } from 'lucide-react';
import AnimatedBackground from '../components/AnimatedBackground.jsx';

export default function NotFoundPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <AnimatedBackground />
      <div className="surface-card max-w-md rounded-3xl p-8 shadow-2xl">
        <div
          className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border"
          style={{
            borderColor: 'color-mix(in srgb, var(--accent) 45%, transparent)',
            background: 'color-mix(in srgb, var(--accent) 12%, transparent)',
            color: 'var(--accent-secondary)',
          }}
        >
          <Terminal className="h-7 w-7" />
        </div>

        <p className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--accent-secondary)' }}>
          Error 404 // Route Not Found
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Page Outside Index
        </h1>
        <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          The route you requested does not exist on this portfolio. Return to the main showcase or open the Admin Console.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-110"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Portfolio
          </Link>
          <Link
            to="/admin"
            className="inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors hover:bg-white/[0.05]"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          >
            <ShieldCheck className="h-4 w-4" />
            Admin
          </Link>
        </div>
      </div>
    </div>
  );
}
