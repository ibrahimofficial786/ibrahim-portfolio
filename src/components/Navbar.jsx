import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Menu, ShieldCheck, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';

const NAV_ITEMS = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Achievements', href: '#achievements' },
  { label: 'Certifications', href: '#certifications' },
  { label: 'Education', href: '#education' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const { portfolio } = usePortfolio();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const resumeUrl = portfolio?.profile?.resumeUrl;
  const resumeHref = resumeUrl
    ? resumeUrl.startsWith('/uploads/')
      ? `${resumeUrl}?download=1`
      : resumeUrl
    : null;

  const initials = (portfolio?.profile?.name || 'SIK')
    .split(' ')
    .filter(Boolean)
    .slice(0, 3)
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'glass-panel border-b shadow-lg shadow-black/10'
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
              borderColor: 'color-mix(in srgb, var(--accent) 45%, transparent)',
              background: 'color-mix(in srgb, var(--accent) 12%, transparent)',
              color: 'var(--accent-secondary)',
            }}
          >
            {initials}
          </span>
          <span className="hidden font-display text-sm font-semibold sm:inline-block" style={{ color: 'var(--text-primary)' }}>
            {portfolio?.profile?.name || 'Syed Ibrahim Khaleel'}
          </span>
        </a>

        {/* Desktop Links */}
        <div className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-white/[0.05]"
              style={{ color: 'var(--text-secondary)' }}
            >
              {item.label}
            </a>
          ))}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {resumeHref && (
            <a
              href={resumeHref}
              download={portfolio?.profile?.resumeFileName || 'Resume.pdf'}
              className="hidden items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all hover:opacity-90 sm:inline-flex"
              style={{
                borderColor: 'color-mix(in srgb, var(--accent) 40%, transparent)',
                background: 'color-mix(in srgb, var(--accent) 12%, transparent)',
                color: 'var(--accent-secondary)',
              }}
            >
              <Download className="h-3.5 w-3.5" />
              Resume
            </a>
          )}

          <Link
            to="/admin"
            title="Admin Dashboard"
            aria-label="Open Admin Dashboard"
            className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-white/[0.06]"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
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
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-white/[0.05]"
                style={{ color: 'var(--text-primary)' }}
              >
                {item.label}
              </a>
            ))}
            {resumeHref && (
              <a
                href={resumeHref}
                download={portfolio?.profile?.resumeFileName || 'Resume.pdf'}
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                <Download className="h-4 w-4" />
                Download Resume
              </a>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
