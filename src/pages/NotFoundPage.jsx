import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import AnimatedBackground from '../components/AnimatedBackground.jsx';

export default function NotFoundPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <AnimatedBackground />
      <div
        className="max-w-md border-[1.5px] border-[#17191C] p-8 shadow-[6px_6px_0px_#17191C]"
        style={{ backgroundColor: 'var(--bg-surface)' }}
      >
        <span
          className="inline-block border border-[#17191C] px-2.5 py-1 font-mono text-xs font-bold text-[#17191C]"
          style={{ backgroundColor: 'var(--accent-coral)' }}
        >
          404 // Route Not Found
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Outside the Index
        </h1>
        <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          The page you requested does not exist on this portfolio. Return to the main showcase or open the Admin Console.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="btn-studio-offset inline-flex items-center gap-2 border-[1.5px] border-[#17191C] px-5 py-2.5 text-sm font-semibold text-white"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Portfolio
          </Link>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 border-[1.5px] border-[#17191C] px-4 py-2.5 text-sm font-semibold hover:bg-[#17191C] hover:text-white"
            style={{ color: 'var(--text-primary)' }}
          >
            Admin <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
