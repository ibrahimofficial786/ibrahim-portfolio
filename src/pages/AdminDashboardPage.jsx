import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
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
  MessagesInbox,
  ProfileEditor,
  ProjectsEditor,
  SkillsEditor,
  SocialEditor,
  WebsiteSettingsEditor,
} from '../components/admin/AdminSectionsEditors.jsx';

const TABS = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Personal Information', icon: User },
  { id: 'about', label: 'About Me', icon: ShieldCheck },
  { id: 'skills', label: 'Skills Management', icon: Cpu },
  { id: 'projects', label: 'Project Management', icon: FolderGit2 },
  { id: 'achievements', label: 'Achievement Management', icon: Trophy },
  { id: 'certifications', label: 'Certification Management', icon: Award },
  { id: 'education', label: 'Education Management', icon: GraduationCap },
  { id: 'social', label: 'Social Media Links', icon: Share2 },
  { id: 'inbox', label: 'Contact Messages', icon: Inbox },
  { id: 'settings', label: 'Website Settings', icon: Palette },
];

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const {
    portfolio,
    backendConnected,
    updatePortfolio,
    saveProfileSection,
    saveSocialSection,
    saveThemeSection,
    crudCreate,
    crudUpdate,
    crudDelete,
    reorderProjects,
    resetPortfolio,
    updatedAt,
  } = usePortfolio();

  const [authChecked, setAuthChecked] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [draft, setDraft] = useState(() => structuredClone(portfolio));
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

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
        navigate('/admin/login', { replace: true });
      }
    })();
    return () => {
      active = false;
    };
  }, [navigate]);

  const hasChanges = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(portfolio),
    [draft, portfolio]
  );

  const showToast = (text, type = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 4000);
  };

  const crud = useMemo(
    () => ({ create: crudCreate, update: crudUpdate, remove: crudDelete }),
    [crudCreate, crudUpdate, crudDelete]
  );

  const handleSave = async () => {
    setSaving(true);
    try {
      const profileChanged =
        JSON.stringify(draft.profile) !== JSON.stringify(portfolio.profile) ||
        JSON.stringify(draft.about) !== JSON.stringify(portfolio.about);
      const socialChanged = JSON.stringify(draft.social) !== JSON.stringify(portfolio.social);
      const themeChanged = JSON.stringify(draft.theme) !== JSON.stringify(portfolio.theme);
      const collectionsChanged =
        JSON.stringify(draft.skills) !== JSON.stringify(portfolio.skills) ||
        JSON.stringify(draft.projects) !== JSON.stringify(portfolio.projects) ||
        JSON.stringify(draft.achievements) !== JSON.stringify(portfolio.achievements) ||
        JSON.stringify(draft.certifications) !== JSON.stringify(portfolio.certifications) ||
        JSON.stringify(draft.education) !== JSON.stringify(portfolio.education);

      if (!collectionsChanged && (profileChanged || socialChanged || themeChanged)) {
        if (profileChanged) await saveProfileSection(draft.profile, draft.about);
        if (socialChanged) await saveSocialSection(draft.social);
        if (themeChanged) await saveThemeSection(draft.theme);
      } else {
        await updatePortfolio(draft);
      }
      showToast('All changes saved permanently to the database.');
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
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: 'var(--accent-secondary)' }}>
              S Ibrahim Khaleel
            </p>
            <p className="font-display text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              Admin Dashboard
            </p>
          </div>
          <button type="button" onClick={() => setSidebarOpen(false)} className="rounded-lg p-1 lg:hidden">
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
                  background: active ? 'color-mix(in srgb, var(--accent) 16%, transparent)' : 'transparent',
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
                {backendConnected
                  ? 'Connected to hosted libSQL / SQLite database'
                  : 'Database API disconnected'}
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
                  Welcome, {draft.profile?.name || 'S Ibrahim Khaleel'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  All portfolio sections, uploaded media URLs, and visitor inquiries are backed by your persistent SQLite / Turso database. Use the sidebar to manage each section or click <strong>Save Changes</strong> to commit updates.
                </p>
                {updatedAt && (
                  <p className="mt-3 font-mono text-xs" style={{ color: 'var(--accent-secondary)' }}>
                    Last saved: {new Date(updatedAt).toLocaleString()}
                  </p>
                )}

                <div className="mt-6 flex flex-wrap gap-2.5">
                  {['profile', 'skills', 'projects', 'achievements', 'certifications', 'settings'].map((tabId) => {
                    const tab = TABS.find((t) => t.id === tabId);
                    return (
                      <button
                        key={tabId}
                        type="button"
                        onClick={() => setActiveTab(tabId)}
                        className="rounded-xl border px-3.5 py-2 text-xs font-medium hover:bg-white/[0.04]"
                        style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                      >
                        {tab?.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'profile' && <ProfileEditor draft={draft} setDraft={setDraft} />}
          {activeTab === 'about' && <AboutEditor draft={draft} setDraft={setDraft} />}
          {activeTab === 'skills' && (
            <SkillsEditor draft={draft} setDraft={setDraft} crud={crud} onToast={showToast} />
          )}
          {activeTab === 'projects' && (
            <ProjectsEditor
              draft={draft}
              setDraft={setDraft}
              crud={crud}
              onReorderProjects={reorderProjects}
              onToast={showToast}
            />
          )}
          {activeTab === 'achievements' && (
            <AchievementsEditor draft={draft} setDraft={setDraft} crud={crud} onToast={showToast} />
          )}
          {activeTab === 'certifications' && (
            <CertificationsEditor draft={draft} setDraft={setDraft} crud={crud} onToast={showToast} />
          )}
          {activeTab === 'education' && (
            <EducationEditor draft={draft} setDraft={setDraft} crud={crud} onToast={showToast} />
          )}
          {activeTab === 'social' && <SocialEditor draft={draft} setDraft={setDraft} />}
          {activeTab === 'inbox' && <MessagesInbox backendConnected={backendConnected} />}
          {activeTab === 'settings' && (
            <WebsiteSettingsEditor
              draft={draft}
              setDraft={setDraft}
              backendConnected={backendConnected}
              onResetDefault={handleReset}
              onToast={showToast}
            />
          )}
        </main>
      </div>
    </div>
  );
}
