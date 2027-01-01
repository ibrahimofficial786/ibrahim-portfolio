import { motion } from 'framer-motion';
import { User } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';

export default function AboutSection() {
  const { portfolio } = usePortfolio();
  const about = portfolio?.about || {};

  return (
    <section id="about" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-10 flex items-center gap-3">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg border"
            style={{
              borderColor: 'color-mix(in srgb, var(--accent) 40%, transparent)',
              background: 'color-mix(in srgb, var(--accent) 12%, transparent)',
              color: 'var(--accent-secondary)',
            }}
          >
            <User className="h-4 w-4" />
          </span>
          <div>
            <p className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--accent-secondary)' }}>
              01 // About Me
            </p>
            <h2 className="font-display text-2xl font-bold sm:text-3xl" style={{ color: 'var(--text-primary)' }}>
              Background &amp; Engineering Philosophy
            </h2>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Editorial Intro */}
          <div className="surface-card rounded-2xl p-6 sm:p-8 lg:col-span-7">
            <h3 className="font-display text-xl font-semibold leading-snug sm:text-2xl" style={{ color: 'var(--text-primary)' }}>
              {about.heading}
            </h3>
            <div className="mt-5 space-y-4 text-sm leading-relaxed sm:text-base" style={{ color: 'var(--text-secondary)' }}>
              {(about.paragraphs || []).map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>

          {/* 2x2 Highlight Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
            {(about.highlights || []).map((item) => (
              <div
                key={item.id}
                className="surface-card flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <span
                    className="font-mono text-[11px] uppercase tracking-wider"
                    style={{ color: 'var(--accent-secondary)' }}
                  >
                    {item.label}
                  </span>
                  <h4
                    className="mt-2 font-display text-lg font-semibold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {item.value}
                  </h4>
                </div>
                <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
