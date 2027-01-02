import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { usePortfolio } from '../context/PortfolioContext.jsx';

const BAND_PALETTES = [
  { bg: 'var(--accent-pale-blue)', ink: '#17191C', tagBg: '#FFFFFF' },
  { bg: 'var(--bg-surface)', ink: 'var(--text-primary)', tagBg: 'var(--bg-elevated)' },
  { bg: 'var(--accent-lime)', ink: '#17191C', tagBg: '#FFFFFF' },
  { bg: 'var(--accent-mint)', ink: '#17191C', tagBg: '#FFFFFF' },
];

export default function SkillsSection() {
  const { portfolio } = usePortfolio();
  const skills = portfolio?.skills || [];
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = useMemo(() => {
    const cats = Array.from(new Set(skills.map((s) => s.category || 'Programming')));
    return ['All', ...cats];
  }, [skills]);

  const grouped = useMemo(() => {
    const map = new Map();
    skills.forEach((s) => {
      const cat = s.category || 'Programming';
      if (activeCategory !== 'All' && cat !== activeCategory) return;
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat).push(s);
    });
    return Array.from(map.entries());
  }, [skills, activeCategory]);

  return (
    <section id="skills" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.45 }}
      >
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs font-medium" style={{ color: 'var(--accent)' }}>
              03 / Technical Skills
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold sm:text-4xl" style={{ color: 'var(--text-primary)' }}>
              Languages, Web, AI &amp; Tooling
            </h2>
          </div>

          {/* Minimal Underline Category Filter */}
          <div className="flex flex-wrap gap-4 border-b pb-2" style={{ borderColor: 'var(--border-subtle)' }}>
            {categories.map((cat) => {
              const selected = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className="relative pb-1 text-xs font-semibold transition-colors"
                  style={{
                    color: selected ? 'var(--text-primary)' : 'var(--text-secondary)',
                  }}
                >
                  {cat}
                  {selected && (
                    <span
                      className="absolute inset-x-0 -bottom-[9px] h-[2px]"
                      style={{ backgroundColor: 'var(--accent)' }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Typographic Color-Coded Studio Bands (No Misleading Proficiency Bars) */}
        <div className="grid gap-6 md:grid-cols-2">
          {grouped.map(([category, items], groupIdx) => {
            const palette = BAND_PALETTES[groupIdx % BAND_PALETTES.length];
            return (
              <div
                key={category}
                className="border-[1.5px] p-6 sm:p-7"
                style={{
                  borderColor: '#17191C',
                  backgroundColor: palette.bg,
                  color: palette.ink,
                }}
              >
                <div className="mb-5 flex items-center justify-between border-b border-current/15 pb-3">
                  <h3 className="font-display text-xl font-bold">{category}</h3>
                  <span className="font-mono text-xs opacity-75">0{groupIdx + 1}</span>
                </div>

                <div className="space-y-4">
                  {items.map((skill) => (
                    <div
                      key={skill.id}
                      className="flex flex-col gap-1 border-b border-current/10 pb-3 last:border-b-0 last:pb-0"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-display text-lg font-bold tracking-tight">
                          {skill.name}
                        </span>
                        {skill.proficiencyLabel && (
                          <span
                            className="border border-current/20 px-2 py-0.5 font-mono text-[11px] font-medium"
                            style={{ backgroundColor: palette.tagBg }}
                          >
                            {skill.proficiencyLabel}
                          </span>
                        )}
                      </div>
                      {skill.description && (
                        <p className="text-xs leading-relaxed opacity-80">{skill.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
}
