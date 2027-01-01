import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Cpu } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';

function getProficiencyLabel(score) {
  if (score >= 85) return 'Strong';
  if (score >= 75) return 'Proficient';
  if (score >= 60) return 'Intermediate';
  return 'Foundational';
}

export default function SkillsSection() {
  const { portfolio } = usePortfolio();
  const skills = portfolio?.skills || [];
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = useMemo(() => {
    const cats = Array.from(new Set(skills.map((s) => s.category || 'General')));
    return ['All', ...cats];
  }, [skills]);

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return skills;
    return skills.filter((s) => (s.category || 'General') === activeCategory);
  }, [skills, activeCategory]);

  return (
    <section id="skills" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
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
              <Cpu className="h-4 w-4" />
            </span>
            <div>
              <p className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--accent-secondary)' }}>
                02 // Technical Skills
              </p>
              <h2 className="font-display text-2xl font-bold sm:text-3xl" style={{ color: 'var(--text-primary)' }}>
                Core Stack &amp; Capabilities
              </h2>
            </div>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => {
              const selected = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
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
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((skill, idx) => {
            const pct = Math.max(5, Math.min(100, Number(skill.proficiency) || 0));
            return (
              <motion.div
                key={skill.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.3) }}
                className="surface-card rounded-2xl p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {skill.name}
                    </h3>
                    <span className="font-mono text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      {skill.category || 'General'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span
                      className="inline-block rounded-md px-2 py-0.5 font-mono text-[11px] font-medium"
                      style={{
                        background: 'color-mix(in srgb, var(--accent) 12%, transparent)',
                        color: 'var(--accent-secondary)',
                      }}
                    >
                      {pct}%
                    </span>
                    <p className="mt-0.5 text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                      {getProficiencyLabel(pct)}
                    </p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div
                  className="mt-4 h-1.5 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: 'var(--bg-elevated)' }}
                >
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${pct}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                    className="h-full rounded-full"
                    style={{
                      background: 'linear-gradient(90deg, var(--accent), var(--accent-secondary))',
                    }}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
}
