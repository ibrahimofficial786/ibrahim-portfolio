import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Eye, Trophy } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import MediaPreviewModal from './MediaPreviewModal.jsx';

export default function AchievementsSection() {
  const { portfolio } = usePortfolio();
  const achievements = portfolio?.achievements || [];
  const [previewItem, setPreviewItem] = useState(null);

  return (
    <section id="achievements" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-12 flex items-center gap-3">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg border"
            style={{
              borderColor: 'color-mix(in srgb, var(--accent) 40%, transparent)',
              background: 'color-mix(in srgb, var(--accent) 12%, transparent)',
              color: 'var(--accent-secondary)',
            }}
          >
            <Trophy className="h-4 w-4" />
          </span>
          <div>
            <p className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--accent-secondary)' }}>
              04 // Recognition
            </p>
            <h2 className="font-display text-2xl font-bold sm:text-3xl" style={{ color: 'var(--text-primary)' }}>
              Achievements &amp; Milestones
            </h2>
          </div>
        </div>

        {/* Timeline */}
        <div className="relative pl-6 sm:pl-8">
          {/* Vertical Spine */}
          <div
            className="absolute bottom-2 left-2.5 top-2 w-px sm:left-3"
            style={{
              background:
                'linear-gradient(to bottom, var(--accent), color-mix(in srgb, var(--accent) 20%, transparent))',
            }}
            aria-hidden="true"
          />

          <div className="space-y-6">
            {achievements.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: Math.min(idx * 0.06, 0.25) }}
                className="relative"
              >
                {/* Timeline Dot */}
                <span
                  className="absolute -left-[22px] top-6 flex h-4 w-4 items-center justify-center rounded-full border-2 sm:-left-[27px]"
                  style={{
                    borderColor: 'var(--accent)',
                    backgroundColor: 'var(--bg-primary)',
                    boxShadow: '0 0 12px var(--accent-glow)',
                  }}
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: 'var(--accent-secondary)' }} />
                </span>

                <div className="surface-card rounded-2xl p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        {item.category && (
                          <span
                            className="rounded-md px-2 py-0.5 font-mono text-[11px] font-medium"
                            style={{
                              background: 'color-mix(in srgb, var(--accent) 12%, transparent)',
                              color: 'var(--accent-secondary)',
                            }}
                          >
                            {item.category}
                          </span>
                        )}
                        {item.date && (
                          <span
                            className="inline-flex items-center gap-1 font-mono text-xs"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            <Calendar className="h-3 w-3" />
                            {item.date}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2 font-display text-lg font-bold sm:text-xl" style={{ color: 'var(--text-primary)' }}>
                        {item.title}
                      </h3>
                      {item.organization && (
                        <p className="mt-0.5 text-xs font-medium sm:text-sm" style={{ color: 'var(--accent-secondary)' }}>
                          {item.organization}
                        </p>
                      )}
                    </div>

                    {item.certificateUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewItem({
                            title: item.title,
                            subtitle: item.organization,
                            url: item.certificateUrl,
                            type: item.certificateType,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-white/[0.05]"
                        style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                      >
                        <Eye className="h-3.5 w-3.5" style={{ color: 'var(--accent-secondary)' }} />
                        View Certificate
                      </button>
                    )}
                  </div>

                  {item.description && (
                    <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {item.description}
                    </p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      <MediaPreviewModal item={previewItem} onClose={() => setPreviewItem(null)} />
    </section>
  );
}
