import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  Briefcase,
  CheckCircle2,
  Cpu,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Palette,
  Save,
  Share2,
  ShieldCheck,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { getAuthStatus, logoutAdmin } from '../lib/api.js';
import {
  AboutEditor,
  AchievementsEditor,
  CertificationsEditor,
  EducationEditor,
  ExperienceEditor,
  MessagesInbox,
  ProfileEditor,
  ProjectsEditor,
  SkillsEditor,
  SocialEditor,
  ThemeAndSecurityEditor,
} from '../components/admin/AdminSectionsEditors.jsx';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile & Hero', icon: User },
  { id: 'about', label: 'About Me', icon: ShieldCheck },
  { id: 'skills', label: 'Skills', icon: Cpu },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'achievements', label: 'Achievements', icon: Trophy },
  { id: 'certifications', label: 'Certifications', icon: Award },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'social', label: 'Social & Contact', icon: Share2 },
  { id: 'inbox', label: 'Inbox Messages', icon: Inbox },
  { id: 'theme', label: 'Theme & Security', icon: Palette },
];

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const {
    portfolio,
    backendConnected,
    localEditingMode,
    setLocalEditingMode,
    updatePortfolio,
    resetPortfolio,
    updatedAt,
  } = usePortfolio();

  const [authChecked, setAuthChecked] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [draft, setDraft] = useState(() => structuredClone(portfolio));
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null); // { text, type }

  useEffect(() => {
    setDraft(structuredClone(portfolio));
  }, [portfolio]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const status = await getAuthStatus();
        if (!active) return;
        if (!status.authenticated) {
          navigate('/admin/login', { replace: true });
          return;
        }
        setAdminUser(status.username);
        setAuthChecked(true);
      } catch {
        if (!active) return;
        if (localEditingMode) {
          setAdminUser('Local Editor');
          setAuthChecked(true);
        } else {
          navigate('/admin/login', { replace: true });
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [navigate, localEditingMode]);

  const hasChanges = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(portfolio),
    [draft, portfolio]
  );

  const showToast = (text, type = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updatePortfolio(draft);
      showToast('All portfolio changes saved persistently.');
    } catch (err) {
      showToast(err.message || 'Failed to save changes.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Reset all portfolio content back to the initial default seed?')) return;
    try {
      await resetPortfolio();
      showToast('Portfolio reset to initial default content.');
    } catch (err) {
      showToast(err.message || 'Failed to reset.', 'error');
    }
  };

  const handleLogout = async () => {
    if (localEditingMode) {
      setLocalEditingMode(false);
      navigate('/', { replace: true });
      return;
    }
    await logoutAdmin();
    navigate('/admin/login', { replace: true });
  };

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div
          className="h-8 w-8 animate-spin rounded-full border-2 border-t-transparent"
          style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }}
        />
      </div>
    );
  }

  const stats = [
    { label: 'Projects', value: draft.projects?.length || 0 },
    { label: 'Skills', value: draft.skills?.length || 0 },
    { label: 'Achievements', value: draft.achievements?.length || 0 },
    { label: 'Certifications', value: draft.certifications?.length || 0 },
  ];

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: 'var(--border-subtle)' }}>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: 'var(--accent-secondary)' }}>
              Portfolio CMS
            </p>
            <p className="font-display text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              Admin Dashboard
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setSidebarOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors"
                style={{
                  background: active
                    ? 'color-mix(in srgb, var(--accent) 16%, transparent)'
                    : 'transparent',
                  color: active ? 'var(--accent-secondary)' : 'var(--text-secondary)',
                }}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t p-4 text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="mb-3 flex items-center justify-between">
            <span style={{ color: 'var(--text-secondary)' }}>Signed in as</span>
            <span className="font-mono font-semibold" style={{ color: 'var(--text-primary)' }}>
              {adminUser}
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium hover:bg-white/[0.04]"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View Live Portfolio
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Editor Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header
          className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3.5 backdrop-blur-md sm:px-6"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--glass-bg)',
          }}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border p-2 lg:hidden"
              style={{ borderColor: 'var(--border-subtle)' }}
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h1 className="font-display text-base font-bold sm:text-lg" style={{ color: 'var(--text-primary)' }}>
                {TABS.find((t) => t.id === activeTab)?.label}
              </h1>
              <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                {backendConnected && !localEditingMode
                  ? 'Connected to Express + SQLite persistent storage'
                  : 'Local Browser Editing Mode (stored in localStorage)'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {hasChanges && (
              <span className="hidden rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 font-mono text-[11px] text-amber-300 sm:inline-block">
                Unsaved changes
              </span>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-lg transition-all hover:brightness-110 disabled:opacity-60"
              style={{
                backgroundColor: 'var(--accent)',
                boxShadow: '0 6px 20px var(--accent-glow)',
              }}
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </header>

        {/* Toast Notification */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50">
            <div
              className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium shadow-2xl ${
                toast.type === 'error'
                  ? 'border-rose-500/40 bg-rose-950/90 text-rose-200'
                  : 'border-emerald-500/40 bg-emerald-950/90 text-emerald-200'
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{toast.text}</span>
            </div>
          </div>
        )}

        {/* Workspace Content */}
        <main className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6 lg:p-8">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map((s) => (
                  <div key={s.label} className="surface-card rounded-2xl p-5">
                    <p className="font-mono text-xs uppercase" style={{ color: 'var(--text-secondary)' }}>
                      {s.label}
                    </p>
                    <p className="mt-2 font-display text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
                      {s.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="surface-card rounded-2xl p-6">
                <h2 className="font-display text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  Welcome, {draft.profile?.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  Use the sections on the left to update your profile, upload a headshot or resume PDF, add new AI/ML projects, attach certificates, customize theme colors, and review incoming contact messages. Click <strong>Save Changes</strong> in the top bar whenever you finish editing.
                </p>
                {updatedAt && (
                  <p className="mt-3 font-mono text-xs" style={{ color: 'var(--accent-secondary)' }}>
                    Last saved: {new Date(updatedAt).toLocaleString()}
                  </p>
                )}

                <div className="mt-6 flex flex-wrap gap-2.5">
                  {['profile', 'projects', 'achievements', 'certifications', 'theme'].map((tabId) => {
                    const tab = TABS.find((t) => t.id === tabId);
                    return (
                      <button
                        key={tabId}
                        type="button"
                        onClick={() => setActiveTab(tabId)}
                        className="rounded-xl border px-3.5 py-2 text-xs font-medium hover:bg-white/[0.04]"
                        style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                      >
                        Edit {tab?.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <ProfileEditor
              draft={draft}
              setDraft={setDraft}
              backendConnected={backendConnected}
              localEditingMode={localEditingMode}
            />
          )}
          {activeTab === 'about' && <AboutEditor draft={draft} setDraft={setDraft} />}
          {activeTab === 'skills' && <SkillsEditor draft={draft} setDraft={setDraft} />}
          {activeTab === 'projects' && (
            <ProjectsEditor
              draft={draft}
              setDraft={setDraft}
              backendConnected={backendConnected}
              localEditingMode={localEditingMode}
            />
          )}
          {activeTab === 'achievements' && (
            <AchievementsEditor
              draft={draft}
              setDraft={setDraft}
              backendConnected={backendConnected}
              localEditingMode={localEditingMode}
            />
          )}
          {activeTab === 'certifications' && (
            <CertificationsEditor
              draft={draft}
              setDraft={setDraft}
              backendConnected={backendConnected}
              localEditingMode={localEditingMode}
            />
          )}
          {activeTab === 'education' && <EducationEditor draft={draft} setDraft={setDraft} />}
          {activeTab === 'experience' && <ExperienceEditor draft={draft} setDraft={setDraft} />}
          {activeTab === 'social' && <SocialEditor draft={draft} setDraft={setDraft} />}
          {activeTab === 'inbox' && <MessagesInbox backendConnected={backendConnected && !localEditingMode} />}
          {activeTab === 'theme' && (
            <ThemeAndSecurityEditor
              draft={draft}
              setDraft={setDraft}
              backendConnected={backendConnected}
              localEditingMode={localEditingMode}
              onResetDefault={handleReset}
              onToast={showToast}
            />
          )}
        </main>
      </div>
    </div>
  );
}
