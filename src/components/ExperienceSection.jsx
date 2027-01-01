import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Sparkles } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';

export default function ExperienceSection() {
  const { portfolio } = usePortfolio();
  const experiences = portfolio?.experiences || [];
  const [activeType, setActiveType] = useState('All');

  const types = useMemo(() => {
    const list = Array.from(new Set(experiences.map((e) => e.type || 'Activity')));
    return ['All', ...list];
  }, [experiences]);

  const filtered = useMemo(() => {
    if (activeType === 'All') return experiences;
    return experiences.filter((e) => (e.type || 'Activity') === activeType);
  }, [experiences, activeType]);

  return (
    <section id="experience" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex items-center gap-3">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg border"
              style={{
                borderColor: 'color-mix(in srgb, var(--accent) 40%, transparent)',
                background: 'color-mix(in srgb, var(--accent) 12%, transparent)',
                color: 'var(--accent-secondary)',
              }}
            >
              <Briefcase className="h-4 w-4" />
            </span>
            <div>
              <p className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--accent-secondary)' }}>
                07 // Experience &amp; Activities
              </p>
              <h2 className="font-display text-2xl font-bold sm:text-3xl" style={{ color: 'var(--text-primary)' }}>
                Hackathons, Workshops &amp; Leadership
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {types.map((t) => {
              const selected = activeType === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setActiveType(t)}
                  className="rounded-lg border px-3 py-1.5 text-xs font-medium transition-all"
                  style={{
                    borderColor: selected
                      ? 'color-mix(in srgb, var(--accent) 55%, transparent)'
                      : 'var(--border-subtle)',
                    background: selected
                      ? 'color-mix(in srgb, var(--accent) 16%, transparent)'
                      : 'var(--bg-surface)',
                    color: selected ? 'var(--accent-secondary)' : 'var(--text-secondary)',
                  }}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((exp, idx) => (
            <motion.div
              key={exp.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.2) }}
              className="surface-card rounded-2xl p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] font-medium"
                  style={{
                    background: 'color-mix(in srgb, var(--accent) 12%, transparent)',
                    color: 'var(--accent-secondary)',
                  }}
                >
                  <Sparkles className="h-3 w-3" />
                  {exp.type || 'Activity'}
                </span>
                {exp.date && (
                  <span className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {exp.date}
                  </span>
                )}
              </div>

              <h3 className="mt-3 font-display text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                {exp.title}
              </h3>
              {exp.organization && (
                <p className="mt-0.5 text-xs font-medium" style={{ color: 'var(--accent-secondary)' }}>
                  {exp.organization}
                </p>
              )}
              <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {exp.description}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
