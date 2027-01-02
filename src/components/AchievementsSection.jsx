import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Eye } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { resolveAssetUrl } from '../lib/api.js';
import MediaPreviewModal from './MediaPreviewModal.jsx';

export default function AchievementsSection() {
  const { portfolio } = usePortfolio();
  const achievements = portfolio?.achievements || [];
  const [previewItem, setPreviewItem] = useState(null);

  return (
    <section id="achievements" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.45 }}
      >
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-medium" style={{ color: 'var(--accent)' }}>
              05 / Recognition
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold sm:text-4xl" style={{ color: 'var(--text-primary)' }}>
              Achievements &amp; Hackathons
            </h2>
          </div>
          <span className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
            Verified entries
          </span>
        </div>

        {/* Editorial Recognition Ledger */}
        <div className="border-t-[1.5px]" style={{ borderColor: '#17191C' }}>
          {achievements.map((item, idx) => {
            const mediaUrl = item.certificateUrl || item.imageUrl;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.2) }}
                className="grid gap-4 border-b py-7 sm:grid-cols-12 sm:items-start sm:gap-6"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                {/* Index & Date */}
                <div className="flex items-center gap-4 sm:col-span-3">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#17191C] font-mono text-xs font-bold text-[#17191C]"
                    style={{ backgroundColor: idx % 2 === 0 ? 'var(--accent-lime)' : 'var(--accent-coral)' }}
                  >
                    0{idx + 1}
                  </span>
                  <div>
                    <p className="font-mono text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {item.date || '—'}
                    </p>
                    {item.category && (
                      <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {item.category}
                      </p>
                    )}
                  </div>
                </div>

                {/* Main Title & Description */}
                <div className="sm:col-span-6">
                  <h3 className="font-display text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                    {item.title}
                  </h3>
                  {item.organization && (
                    <p className="mt-1 text-sm font-semibold" style={{ color: 'var(--accent)' }}>
                      {item.organization}
                    </p>
                  )}
                  {item.description && (
                    <p className="mt-2.5 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {item.description}
                    </p>
                  )}
                </div>

                {/* Optional Image / Certificate / Supporting Link */}
                <div className="flex flex-wrap items-center gap-3 sm:col-span-3 sm:justify-end">
                  {item.imageUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewItem({
                          title: item.title,
                          subtitle: item.organization,
                          url: item.imageUrl,
                          type: 'image/*',
                        })
                      }
                      className="h-14 w-20 overflow-hidden border border-[#17191C] bg-white"
                    >
                      <img
                        src={resolveAssetUrl(item.imageUrl)}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    </button>
                  )}

                  {mediaUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewItem({
                          title: item.title,
                          subtitle: item.organization,
                          url: mediaUrl,
                          type: item.certificateType,
                        })
                      }
                      className="editorial-link text-xs font-bold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View Proof
                    </button>
                  )}

                  {item.supportingLink && (
                    <a
                      href={item.supportingLink}
                      target="_blank"
                      rel="noreferrer"
                      className="editorial-link text-xs font-bold"
                      style={{ color: 'var(--accent)' }}
                    >
                      Link <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      <MediaPreviewModal item={previewItem} onClose={() => setPreviewItem(null)} />
    </section>
  );
}
