import { useEffect, useRef } from 'react';
import { usePortfolio } from '../context/PortfolioContext.jsx';

export default function AnimatedBackground() {
  const { portfolio } = usePortfolio();
  const canvasRef = useRef(null);
  const enabled = portfolio?.theme?.enableAnimatedBg !== false;
  const isLight = portfolio?.theme?.mode === 'light';

  useEffect(() => {
    if (!enabled) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = Math.min(window.innerHeight, 900));

    const nodeCount = Math.min(36, Math.max(18, Math.floor(width / 42)));
    const nodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      r: Math.random() * 1.6 + 0.9,
    }));

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = Math.min(window.innerHeight, 900);
    };
    window.addEventListener('resize', onResize);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#6366f1';

      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = isLight ? 'rgba(79, 70, 229, 0.22)' : 'rgba(165, 180, 252, 0.28)';
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 150) {
            const alpha = (1 - dist / 150) * (isLight ? 0.08 : 0.14);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = accent;
            ctx.globalAlpha = alpha;
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
      }

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', onResize);
    };
  }, [enabled, isLight]);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {/* Subtle architectural grid */}
      <div className="bg-grid-architectural absolute inset-0 opacity-70" />

      {/* Top radial focus aura */}
      <div
        className="absolute -top-48 left-1/2 h-[540px] w-[920px] -translate-x-1/2 rounded-full blur-[120px] transition-colors duration-700"
        style={{ background: 'var(--accent-glow)' }}
      />

      {/* Neural constellation canvas */}
      {enabled && (
        <canvas
          ref={canvasRef}
          className="absolute inset-x-0 top-0 h-[900px] w-full opacity-80"
        />
      )}

      {/* Bottom fade */}
      <div
        className="absolute inset-x-0 bottom-0 h-40"
        style={{
          background: 'linear-gradient(to top, var(--bg-primary), transparent)',
        }}
      />
    </div>
  );
}
