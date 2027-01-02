import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_PORTFOLIO, THEME_PRESETS } from '../../shared/defaultPortfolio.js';
import {
  createResourceItem,
  deleteResourceItem,
  fetchPortfolio,
  reorderCertificationsRemote,
  reorderProjectsRemote,
  reorderSkillsRemote,
  resetPortfolioRemote,
  savePortfolioRemote,
  updateProfileRemote,
  updateResourceItem,
  updateSocialRemote,
  updateThemeRemote,
} from '../lib/api.js';

const PortfolioContext = createContext(null);

function hexToRgba(hex, alpha) {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(36, 87, 214, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function applyThemeAndSeo(theme = DEFAULT_PORTFOLIO.theme) {
  const root = document.documentElement;
  const preset = THEME_PRESETS.find((p) => p.id === theme.accentPreset) || THEME_PRESETS[0];
  const accent = theme.useCustomAccent && theme.customAccent ? theme.customAccent : preset.accent;
  const accentSecondary = theme.useCustomAccent ? accent : preset.accentSecondary;
  const glow = theme.useCustomAccent ? hexToRgba(accent, 0.14) : preset.glow;

  root.style.setProperty('--accent', accent);
  root.style.setProperty('--accent-secondary', accentSecondary);
  root.style.setProperty('--accent-glow', glow);

  if (theme.mode === 'dark') {
    root.classList.add('dark');
    root.classList.remove('theme-light');
  } else {
    root.classList.remove('dark');
    root.classList.add('theme-light');
  }

  // Apply editable SEO metadata dynamically
  if (theme.seoTitle) {
    document.title = theme.seoTitle;
  }
  const descMeta = document.querySelector('meta[name="description"]');
  if (descMeta && theme.seoDescription) {
    descMeta.setAttribute('content', theme.seoDescription);
  }
  const kwMeta = document.querySelector('meta[name="keywords"]');
  if (kwMeta && theme.seoKeywords) {
    kwMeta.setAttribute('content', theme.seoKeywords);
  }
}

export function PortfolioProvider({ children }) {
  const [portfolio, setPortfolio] = useState(DEFAULT_PORTFOLIO);
  const [loading, setLoading] = useState(true);
  const [backendConnected, setBackendConnected] = useState(false);
  const [updatedAt, setUpdatedAt] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    const result = await fetchPortfolio();
    setPortfolio(result.portfolio);
    setBackendConnected(result.backendConnected);
    setUpdatedAt(result.updatedAt);
    applyThemeAndSeo(result.portfolio?.theme);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    applyThemeAndSeo(portfolio?.theme);
  }, [portfolio?.theme]);

  const updatePortfolio = useCallback(async (nextPortfolio) => {
    const res = await savePortfolioRemote(nextPortfolio);
    setPortfolio(res.portfolio);
    setUpdatedAt(res.updatedAt);
    return res;
  }, []);

  const saveProfileSection = useCallback(async (profile, about) => {
    const res = await updateProfileRemote(profile, about);
    setPortfolio((prev) => ({ ...prev, profile: res.profile, about: res.about }));
    setUpdatedAt(res.updatedAt);
    return res;
  }, []);

  const saveSocialSection = useCallback(async (social) => {
    const res = await updateSocialRemote(social);
    setPortfolio((prev) => ({ ...prev, social: res.social }));
    setUpdatedAt(new Date().toISOString());
    return res;
  }, []);

  const saveThemeSection = useCallback(async (theme) => {
    const res = await updateThemeRemote(theme);
    setPortfolio((prev) => ({ ...prev, theme: res.theme }));
    setUpdatedAt(new Date().toISOString());
    return res;
  }, []);

  const crudCreate = useCallback(
    async (resource, portfolioKey, singularKey, item, prepend = true) => {
      const res = await createResourceItem(resource, item);
      const created = res[singularKey];
      setPortfolio((prev) => ({
        ...prev,
        [portfolioKey]: prepend
          ? [created, ...(prev[portfolioKey] || [])]
          : [...(prev[portfolioKey] || []), created],
      }));
      setUpdatedAt(new Date().toISOString());
      return created;
    },
    []
  );

  const crudUpdate = useCallback(async (resource, portfolioKey, singularKey, id, item) => {
    const res = await updateResourceItem(resource, id, item);
    const updated = res[singularKey];
    setPortfolio((prev) => ({
      ...prev,
      [portfolioKey]: (prev[portfolioKey] || []).map((x) => (x.id === id ? updated : x)),
    }));
    setUpdatedAt(new Date().toISOString());
    return updated;
  }, []);

  const crudDelete = useCallback(async (resource, portfolioKey, id) => {
    await deleteResourceItem(resource, id);
    setPortfolio((prev) => ({
      ...prev,
      [portfolioKey]: (prev[portfolioKey] || []).filter((x) => x.id !== id),
    }));
    setUpdatedAt(new Date().toISOString());
    return true;
  }, []);

  const reorderProjects = useCallback(async (nextProjects) => {
    const orderedIds = nextProjects.map((p) => p.id);
    const res = await reorderProjectsRemote(orderedIds);
    setPortfolio((prev) => ({ ...prev, projects: res.projects || nextProjects }));
    setUpdatedAt(new Date().toISOString());
    return res;
  }, []);

  const reorderSkills = useCallback(async (nextSkills) => {
    const orderedIds = nextSkills.map((s) => s.id);
    const res = await reorderSkillsRemote(orderedIds);
    setPortfolio((prev) => ({ ...prev, skills: res.skills || nextSkills }));
    setUpdatedAt(new Date().toISOString());
    return res;
  }, []);

  const reorderCertifications = useCallback(async (nextCerts) => {
    const orderedIds = nextCerts.map((c) => c.id);
    const res = await reorderCertificationsRemote(orderedIds);
    setPortfolio((prev) => ({ ...prev, certifications: res.certifications || nextCerts }));
    setUpdatedAt(new Date().toISOString());
    return res;
  }, []);

  const resetPortfolio = useCallback(async () => {
    const res = await resetPortfolioRemote();
    setPortfolio(res.portfolio);
    setUpdatedAt(res.updatedAt);
    return res;
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        portfolio,
        setPortfolio,
        loading,
        backendConnected,
        updatedAt,
        refresh,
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
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside PortfolioProvider');
  }
  return ctx;
}
