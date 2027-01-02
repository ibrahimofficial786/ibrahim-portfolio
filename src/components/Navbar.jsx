import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';

const NAV_ITEMS = [
  { num: '01', label: 'Home', id: 'top', href: '#top' },
  { num: '02', label: 'About', id: 'about', href: '#about' },
  { num: '03', label: 'Skills', id: 'skills', href: '#skills' },
  { num: '04', label: 'Projects', id: 'projects', href: '#projects' },
  { num: '05', label: 'Achievements', id: 'achievements', href: '#achievements' },
  { num: '06', label: 'Certificates', id: 'certifications', href: '#certifications' },
  { num: '07', label: 'Education', id: 'education', href: '#education' },
  { num: '08', label: 'Contact', id: 'contact', href: '#contact' },
];

export default function Navbar() {
  const { portfolio } = usePortfolio();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState('top');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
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
      { rootMargin: '-20% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [portfolio]);

  const displayName = portfolio?.profile?.name || 'S Ibrahim Khaleel';

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-300 ${
        scrolled ? 'glass-panel' : 'bg-[var(--bg-primary)]/80 backdrop-blur-sm'
      }`}
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8"
      >
        {/* Editorial Wordmark */}
        <a
          href="#top"
          className="group flex items-center gap-3 focus:outline-none"
        >
          <span
            className="flex h-9 w-9 items-center justify-center border-[1.5px] font-mono text-xs font-semibold transition-transform duration-200 group-hover:-translate-y-0.5"
            style={{
              borderColor: 'var(--text-primary)',
              backgroundColor: 'var(--accent-lime)',
              color: '#17191C',
            }}
          >
            SIK
          </span>
          <span
            className="hidden font-display text-sm font-bold tracking-tight sm:inline-block"
            style={{ color: 'var(--text-primary)' }}
          >
            {displayName}
          </span>
        </a>

        {/* Minimal Editorial Index Links (no pill backgrounds) */}
        <div className="hidden items-center gap-5 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                className="group relative py-1.5 text-[13px] font-medium transition-colors"
                style={{
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                }}
              >
                <span className="mr-1 font-mono text-[10px] opacity-60">{item.num}</span>
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className="absolute inset-x-0 -bottom-0.5 h-[2px]"
                    style={{ backgroundColor: 'var(--accent)' }}
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
              </a>
            );
          })}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          <Link
            to="/admin"
            title="Admin Dashboard"
            aria-label="Open Admin Dashboard"
            className="inline-flex items-center gap-1 border-[1.5px] px-3 py-1.5 text-xs font-semibold transition-all hover:-translate-y-0.5"
            style={{
              borderColor: 'var(--text-primary)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
            }}
          >
            <span>Admin</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center border-[1.5px] lg:hidden"
            style={{
              borderColor: 'var(--text-primary)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
            }}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Distinctive Mobile Studio Index Drawer */}
      {mobileOpen && (
        <div
          className="border-t px-4 py-5 lg:hidden"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-primary)',
          }}
        >
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between border px-3.5 py-3 text-sm font-medium transition-colors"
                  style={{
                    borderColor: isActive ? 'var(--text-primary)' : 'var(--border-subtle)',
                    backgroundColor: isActive ? 'var(--accent-lime)' : 'var(--bg-surface)',
                    color: isActive ? '#17191C' : 'var(--text-primary)',
                  }}
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-[11px] opacity-65">{item.num}</span>
                </a>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
