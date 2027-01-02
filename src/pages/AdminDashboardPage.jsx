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
  { id: 'certifications', label: 'Certificate Management', icon: Award },
  { id: 'education', label: 'Education Management', icon: GraduationCap },
  { id: 'social', label: 'Social Links', icon: Share2 },
  { id: 'inbox', label: 'Contact Messages', icon: Inbox },
  { id: 'settings', label: 'Website & SEO Settings', icon: Palette },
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
    reorderSkills,
    reorderCertifications,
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
    { label: 'Projects', value: draft.projects?.length || 0, bg: 'var(--accent-pale-blue)' },
    { label: 'Skills', value: draft.skills?.length || 0, bg: 'var(--accent-lime)' },
    { label: 'Achievements', value: draft.achievements?.length || 0, bg: 'var(--accent-mint)' },
    { label: 'Certificates', value: draft.certifications?.length || 0, bg: 'var(--bg-surface)' },
  ];

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r-[1.5px] transition-transform duration-200 lg:static lg:translate-x-0 ${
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
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
              S Ibrahim Khaleel
            </p>
            <p className="font-display text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              Admin Studio
            </p>
          </div>
          <button type="button" onClick={() => setSidebarOpen(false)} className="p-1 lg:hidden">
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
                className="flex w-full items-center gap-2.5 border px-3 py-2 text-left text-xs font-semibold transition-colors"
                style={{
                  borderColor: active ? '#17191C' : 'transparent',
                  backgroundColor: active ? 'var(--accent-lime)' : 'transparent',
                  color: active ? '#17191C' : 'var(--text-secondary)',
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
            <span className="font-mono font-bold" style={{ color: 'var(--text-primary)' }}>
              {adminUser}
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-1.5 border border-[#17191C] px-3 py-2 text-xs font-semibold hover:bg-[#17191C] hover:text-white"
              style={{ color: 'var(--text-primary)' }}
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View Live Portfolio
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-1.5 border border-rose-600/40 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-600 hover:text-white"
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
              className="border p-2 lg:hidden"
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
                  ? 'Connected to Turso / SQLite persistent database'
                  : 'Database API disconnected'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {hasChanges && (
              <span className="hidden border border-amber-700 bg-amber-100 px-2.5 py-1 font-mono text-[11px] font-semibold text-amber-900 sm:inline-block">
                Unsaved changes
              </span>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="btn-studio-offset inline-flex items-center gap-2 border-[1.5px] border-[#17191C] px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </header>

        {toast && (
          <div className="fixed bottom-5 right-5 z-50">
            <div
              className={`flex items-center gap-2 border-[1.5px] border-[#17191C] px-4 py-3 text-xs font-bold shadow-[4px_4px_0px_#17191C] ${
                toast.type === 'error'
                  ? 'bg-rose-100 text-rose-900'
                  : 'bg-[#D8EF9B] text-[#17191C]'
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
                  <div
                    key={s.label}
                    className="border-[1.5px] border-[#17191C] p-5"
                    style={{ backgroundColor: s.bg, color: '#17191C' }}
                  >
                    <p className="font-mono text-xs font-semibold uppercase opacity-75">
                      {s.label}
                    </p>
                    <p className="mt-2 font-display text-3xl font-bold">{s.value}</p>
                  </div>
                ))}
              </div>

              <div
                className="border-[1.5px] p-6"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
              >
                <h2 className="font-display text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  Welcome, {draft.profile?.name || 'S Ibrahim Khaleel'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  Manage every section of your portfolio, upload real certificate photos and PDFs, reorder projects and skills, and review contact messages. Changes persist directly to Turso / SQLite and Vercel Blob / local uploads.
                </p>
                {updatedAt && (
                  <p className="mt-3 font-mono text-xs font-semibold" style={{ color: 'var(--accent)' }}>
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
                        className="border border-[#17191C] px-3.5 py-2 text-xs font-semibold hover:bg-[#17191C] hover:text-white"
                        style={{ color: 'var(--text-primary)' }}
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
            <SkillsEditor
              draft={draft}
              setDraft={setDraft}
              crud={crud}
              onReorderSkills={reorderSkills}
              onToast={showToast}
            />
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
            <CertificationsEditor
              draft={draft}
              setDraft={setDraft}
              crud={crud}
              onReorderCertifications={reorderCertifications}
              onToast={showToast}
            />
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
