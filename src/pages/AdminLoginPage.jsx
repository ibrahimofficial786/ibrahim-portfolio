import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  KeyRound,
  Lock,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import AnimatedBackground from '../components/AnimatedBackground.jsx';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import {
  getAuthStatus,
  loginAdmin,
  setupAdminAccount,
} from '../lib/api.js';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { setLocalEditingMode, refresh } = usePortfolio();

  const [checking, setChecking] = useState(true);
  const [backendUp, setBackendUp] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const status = await getAuthStatus();
        if (!active) return;
        setBackendUp(true);
        if (status.authenticated) {
          navigate('/admin', { replace: true });
          return;
        }
        setNeedsSetup(Boolean(status.needsSetup));
      } catch {
        if (!active) return;
        setBackendUp(false);
      } finally {
        if (active) setChecking(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (needsSetup) {
      if (username.trim().length < 3) {
        setError('Username must be at least 3 characters.');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (needsSetup) {
        await setupAdminAccount(username.trim(), password);
      } else {
        await loginAdmin(username.trim(), password);
      }
      await refresh();
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const enterLocalMode = () => {
    setLocalEditingMode(true);
    navigate('/admin', { replace: true });
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <AnimatedBackground />

      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-xs font-medium transition-colors hover:underline"
          style={{ color: 'var(--text-secondary)' }}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Public Portfolio
        </Link>

        <div className="surface-card rounded-3xl p-7 shadow-2xl sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div
              className="flex h-11 w-11 items-center justify-center rounded-xl border"
              style={{
                borderColor: 'color-mix(in srgb, var(--accent) 45%, transparent)',
                background: 'color-mix(in srgb, var(--accent) 14%, transparent)',
                color: 'var(--accent-secondary)',
              }}
            >
              {needsSetup ? <UserPlus className="h-5 w-5" /> : <ShieldCheck className="h-5 w-5" />}
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider" style={{ color: 'var(--accent-secondary)' }}>
                Portfolio CMS
              </p>
              <h1 className="font-display text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {!backendUp
                  ? 'Backend Server Offline'
                  : needsSetup
                    ? 'Initialize Admin Account'
                    : 'Admin Sign In'}
              </h1>
            </div>
          </div>

          {checking ? (
            <div className="flex items-center justify-center py-10">
              <div
                className="h-7 w-7 animate-spin rounded-full border-2 border-t-transparent"
                style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }}
              />
            </div>
          ) : !backendUp ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200">
                <div className="mb-1.5 flex items-center gap-2 font-semibold text-amber-300">
                  <AlertTriangle className="h-4 w-4" />
                  Express &amp; SQLite Backend Not Detected
                </div>
                <p>
                  To authenticate securely and persist files/edits to the database, start the server with{' '}
                  <code className="rounded bg-black/30 px-1.5 py-0.5">npm run dev</code>.
                </p>
              </div>

              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Alternatively, you can use <strong>Local Browser Editing Mode</strong> to edit content in{' '}
                <code>localStorage</code> and export/import your portfolio JSON.
              </p>

              <button
                type="button"
                onClick={enterLocalMode}
                className="w-full rounded-xl px-4 py-3 text-sm font-semibold text-white transition-all hover:brightness-110"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                Continue in Local Editing Mode
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {needsSetup && (
                <p
                  className="rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed"
                  style={{
                    borderColor: 'color-mix(in srgb, var(--accent) 40%, transparent)',
                    background: 'color-mix(in srgb, var(--accent) 10%, transparent)',
                    color: 'var(--text-primary)',
                  }}
                >
                  First-time setup: create your private admin username and password. Credentials are hashed with scrypt and stored securely in SQLite—never in frontend code.
                </p>
              )}

              <div>
                <label htmlFor="admin-user" className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Username
                </label>
                <input
                  id="admin-user"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="syed_admin"
                  className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div>
                <label htmlFor="admin-pass" className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Password
                </label>
                <input
                  id="admin-pass"
                  type="password"
                  autoComplete={needsSetup ? 'new-password' : 'current-password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              {needsSetup && (
                <div>
                  <label htmlFor="admin-pass-confirm" className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    Confirm Password
                  </label>
                  <input
                    id="admin-pass-confirm"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:brightness-110 disabled:opacity-60"
                style={{
                  backgroundColor: 'var(--accent)',
                  boxShadow: '0 8px 24px var(--accent-glow)',
                }}
              >
                {needsSetup ? <KeyRound className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                {submitting
                  ? 'Please wait...'
                  : needsSetup
                    ? 'Create Admin Account'
                    : 'Sign In to Dashboard'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
