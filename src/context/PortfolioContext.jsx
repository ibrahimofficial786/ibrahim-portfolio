import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_PORTFOLIO, THEME_PRESETS } from '../../shared/defaultPortfolio.js';
import {
  clearLocalPortfolio,
  fetchPortfolio,
  resetPortfolioRemote,
  saveLocalPortfolio,
  savePortfolioRemote,
} from '../lib/api.js';

const PortfolioContext = createContext(null);

function hexToRgba(hex, alpha) {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(99, 102, 241, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function applyThemeVariables(theme = DEFAULT_PORTFOLIO.theme) {
  const root = document.documentElement;
  const preset = THEME_PRESETS.find((p) => p.id === theme.accentPreset) || THEME_PRESETS[0];
  const accent = theme.useCustomAccent && theme.customAccent ? theme.customAccent : preset.accent;
  const accentSecondary = theme.useCustomAccent ? accent : preset.accentSecondary;
  const glow = theme.useCustomAccent ? hexToRgba(accent, 0.22) : preset.glow;

  root.style.setProperty('--accent', accent);
  root.style.setProperty('--accent-secondary', accentSecondary);
  root.style.setProperty('--accent-glow', glow);

  if (theme.mode === 'light') {
    root.classList.remove('dark');
    root.classList.add('theme-light');
  } else {
    root.classList.add('dark');
    root.classList.remove('theme-light');
  }
}

export function PortfolioProvider({ children }) {
  const [portfolio, setPortfolio] = useState(DEFAULT_PORTFOLIO);
  const [loading, setLoading] = useState(true);
  const [backendConnected, setBackendConnected] = useState(false);
  const [localEditingMode, setLocalEditingMode] = useState(false);
  const [updatedAt, setUpdatedAt] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    const result = await fetchPortfolio();
    setPortfolio(result.portfolio);
    setBackendConnected(result.backendConnected);
    setUpdatedAt(result.updatedAt);
    applyThemeVariables(result.portfolio?.theme);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    applyThemeVariables(portfolio?.theme);
  }, [portfolio?.theme]);

  const updatePortfolio = useCallback(
    async (nextPortfolio) => {
      if (backendConnected && !localEditingMode) {
        const res = await savePortfolioRemote(nextPortfolio);
        setPortfolio(res.portfolio);
        setUpdatedAt(res.updatedAt);
        return res;
      }
      const res = saveLocalPortfolio(nextPortfolio);
      setPortfolio(res.portfolio);
      setUpdatedAt(res.updatedAt);
      return res;
    },
    [backendConnected, localEditingMode]
  );

  const resetPortfolio = useCallback(async () => {
    if (backendConnected && !localEditingMode) {
      const res = await resetPortfolioRemote();
      setPortfolio(res.portfolio);
      setUpdatedAt(res.updatedAt);
      return res;
    }
    clearLocalPortfolio();
    const fresh = structuredClone(DEFAULT_PORTFOLIO);
    setPortfolio(fresh);
    setUpdatedAt(new Date().toISOString());
    return { portfolio: fresh };
  }, [backendConnected, localEditingMode]);

  return (
    <PortfolioContext.Provider
      value={{
        portfolio,
        setPortfolio,
        loading,
        backendConnected,
        localEditingMode,
        setLocalEditingMode,
        updatedAt,
        refresh,
        updatePortfolio,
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
