import { useState } from 'react';
import { motion } from 'framer-motion';
import { Award, ExternalLink, Eye, FileCheck2 } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { resolveAssetUrl } from '../lib/api.js';
import MediaPreviewModal from './MediaPreviewModal.jsx';

export default function CertificationsSection() {
  const { portfolio } = usePortfolio();
  const certifications = portfolio?.certifications || [];
  const [previewItem, setPreviewItem] = useState(null);

  return (
    <section id="certifications" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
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
            <Award className="h-4 w-4" />
          </span>
          <div>
            <p className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--accent-secondary)' }}>
              05 // Certifications
            </p>
            <h2 className="font-display text-2xl font-bold sm:text-3xl" style={{ color: 'var(--text-primary)' }}>
              Verified Credentials &amp; Courses
            </h2>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {certifications.map((cert, idx) => {
            const isPdf =
              cert.fileType === 'application/pdf' ||
              (cert.fileUrl || '').toLowerCase().endsWith('.pdf') ||
              (cert.fileUrl || '').startsWith('data:application/pdf');

            return (
              <motion.div
                key={cert.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.25) }}
                className="surface-card flex flex-col justify-between overflow-hidden rounded-2xl"
              >
                {/* Preview Header if file uploaded */}
                {cert.fileUrl ? (
                  isPdf ? (
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewItem({
                          title: cert.title,
                          subtitle: cert.issuer,
                          url: cert.fileUrl,
                          type: cert.fileType,
                          fileName: cert.fileName,
                        })
                      }
                      className="flex h-36 w-full flex-col items-center justify-center gap-2 border-b transition-colors hover:bg-white/[0.02]"
                      style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
                    >
                      <FileCheck2 className="h-8 w-8" style={{ color: 'var(--accent-secondary)' }} />
                      <span className="font-mono text-xs" style={{ color: 'var(--text-primary)' }}>
                        PDF Certificate · Click to View
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewItem({
                          title: cert.title,
                          subtitle: cert.issuer,
                          url: cert.fileUrl,
                          type: cert.fileType,
                          fileName: cert.fileName,
                        })
                      }
                      className="h-36 w-full overflow-hidden border-b focus:outline-none"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    >
                      <img
                        src={resolveAssetUrl(cert.fileUrl)}
                        alt={cert.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                      />
                    </button>
                  )
                ) : null}

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px]" style={{ color: 'var(--accent-secondary)' }}>
                        {cert.date || 'Verified'}
                      </span>
                      <FileCheck2 className="h-4 w-4" style={{ color: 'var(--text-secondary)' }} />
                    </div>
                    <h3 className="mt-2 font-display text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                      {cert.title}
                    </h3>
                    <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {cert.issuer}
                    </p>
                  </div>

                  <div
                    className="mt-5 flex items-center gap-2 border-t pt-3.5"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    {cert.fileUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewItem({
                            title: cert.title,
                            subtitle: cert.issuer,
                            url: cert.fileUrl,
                            type: cert.fileType,
                            fileName: cert.fileName,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-white/[0.05]"
                        style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Inspect
                      </button>
                    )}

                    {cert.credentialUrl && (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-white/[0.05]"
                        style={{ borderColor: 'var(--border-subtle)', color: 'var(--accent-secondary)' }}
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Credential
                      </a>
                    )}
                  </div>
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
