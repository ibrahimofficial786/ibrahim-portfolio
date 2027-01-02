import { usePortfolio } from '../context/PortfolioContext.jsx';

export default function AnimatedBackground() {
  const { portfolio } = usePortfolio();
  const enabled = portfolio?.theme?.enableAnimatedBg !== false;

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {/* Crisp studio dot matrix */}
      <div className="bg-studio-dots absolute inset-0 opacity-75" />

      {/* Subtle architectural editorial color fields (no dark neon glow) */}
      {enabled && (
        <>
          <div
            className="absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full opacity-55 blur-3xl transition-transform duration-1000"
            style={{ backgroundColor: 'var(--accent-pale-blue)' }}
          />
          <div
            className="absolute -left-28 top-[38%] h-[360px] w-[360px] rounded-full opacity-45 blur-3xl"
            style={{ backgroundColor: 'var(--accent-mint)' }}
          />
        </>
      )}
    </div>
  );
}
