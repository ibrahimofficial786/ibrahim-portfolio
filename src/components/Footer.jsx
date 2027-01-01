import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';

export default function Footer() {
  const { portfolio } = usePortfolio();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t py-10" style={{ borderColor: 'var(--border-subtle)' }}>
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
        <div className="text-center sm:text-left">
          <p className="font-display text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            {portfolio?.profile?.name || 'S Ibrahim Khaleel'}
          </p>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
            © {year} · S Ibrahim Khaleel · B.Tech CSE (AI &amp; ML)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
          <a href="#top" className="hover:underline">
            Home
          </a>
          <a href="#projects" className="hover:underline">
            Projects
          </a>
          <a href="#achievements" className="hover:underline">
            Achievements
          </a>
          <a href="#education" className="hover:underline">
            Education
          </a>
          <a href="#contact" className="hover:underline">
            Contact
          </a>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 transition-colors hover:bg-white/[0.04]"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <ShieldCheck className="h-3.5 w-3.5" style={{ color: 'var(--accent-secondary)' }} />
            Admin Console
          </Link>
        </div>
      </div>
    </footer>
  );
}
