import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';

export default function Footer() {
  const { portfolio } = usePortfolio();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t-[1.5px] py-10" style={{ borderColor: '#17191C', backgroundColor: 'var(--bg-surface)' }}>
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <p className="font-display text-base font-bold" style={{ color: 'var(--text-primary)' }}>
            {portfolio?.profile?.name || 'S Ibrahim Khaleel'}
          </p>
          <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
            © {year} · Kuppam Engineering College · Built with React, Turso/SQLite &amp; Vercel Blob.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
          <a href="#top" className="editorial-link">
            Home
          </a>
          <a href="#projects" className="editorial-link">
            Projects
          </a>
          <a href="#certifications" className="editorial-link">
            Certificates
          </a>
          <a href="#contact" className="editorial-link">
            Contact
          </a>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1 border border-[#17191C] bg-[var(--accent-lime)] px-3 py-1.5 text-xs font-bold text-[#17191C] hover:bg-[#17191C] hover:text-white"
          >
            Admin Console <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
