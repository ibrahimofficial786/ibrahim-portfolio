import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, ShieldCheck, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';

const NAV_ITEMS = [
  { label: 'Home', id: 'top', href: '#top' },
  { label: 'About', id: 'about', href: '#about' },
  { label: 'Skills', id: 'skills', href: '#skills' },
  { label: 'Projects', id: 'projects', href: '#projects' },
  { label: 'Achievements', id: 'achievements', href: '#achievements' },
  { label: 'Certifications', id: 'certifications', href: '#certifications' },
  { label: 'Education', id: 'education', href: '#education' },
  { label: 'Contact', id: 'contact', href: '#contact' },
];

export default function Navbar() {
  const { portfolio } = usePortfolio();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState('top');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const elements = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [portfolio]);

  const displayName = portfolio?.profile?.name || 'S Ibrahim Khaleel';

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'glass-panel border-b shadow-lg shadow-black/20'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8"
      >
        {/* Brand Monogram */}
        <a
          href="#top"
          className="group flex items-center gap-2.5 text-sm font-semibold tracking-tight focus:outline-none"
        >
          <span
            className="flex h-9 w-9 items-center justify-center rounded-xl border font-mono text-xs font-semibold transition-transform duration-200 group-hover:scale-105"
            style={{
              borderColor: 'color-mix(in srgb, var(--accent-secondary) 45%, transparent)',
              background: 'color-mix(in srgb, var(--accent) 14%, transparent)',
              color: 'var(--accent-secondary)',
            }}
          >
            SIK
          </span>
          <span
            className="hidden font-display text-sm font-semibold sm:inline-block"
            style={{ color: 'var(--text-primary)' }}
          >
            {displayName}
          </span>
        </a>

        {/* Desktop Links */}
        <div className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                className="rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all hover:bg-white/[0.05]"
                style={{
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  background: isActive
                    ? 'color-mix(in srgb, var(--accent) 16%, transparent)'
                    : 'transparent',
                }}
              >
                {item.label}
              </a>
            );
          })}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <Link
            to="/admin"
            title="Admin Dashboard"
            aria-label="Open Admin Dashboard"
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-white/[0.06]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <ShieldCheck className="h-3.5 w-3.5" style={{ color: 'var(--accent-secondary)' }} />
            <span className="hidden sm:inline">Admin</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border lg:hidden"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="glass-panel border-t px-4 py-4 lg:hidden"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-white/[0.05]"
                  style={{
                    color: isActive ? 'var(--accent-secondary)' : 'var(--text-primary)',
                    background: isActive
                      ? 'color-mix(in srgb, var(--accent) 14%, transparent)'
                      : 'transparent',
                  }}
                >
                  {item.label}
                </a>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
