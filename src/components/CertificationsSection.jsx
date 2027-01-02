import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Eye, FileText } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { resolveAssetUrl } from '../lib/api.js';
import MediaPreviewModal from './MediaPreviewModal.jsx';

export default function CertificationsSection() {
  const { portfolio } = usePortfolio();
  const certifications = useMemo(
    () => (portfolio?.certifications || []).filter((c) => c.published !== false),
    [portfolio?.certifications]
  );
  const [previewItem, setPreviewItem] = useState(null);

  return (
    <section id="certifications" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.45 }}
      >
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-medium" style={{ color: 'var(--accent)' }}>
              06 / Certificates
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold sm:text-4xl" style={{ color: 'var(--text-primary)' }}>
              Verified Credentials &amp; Documents
            </h2>
          </div>
          <span className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
            {certifications.length} Published
          </span>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {certifications.map((cert, idx) => {
            const fileSrc = resolveAssetUrl(cert.fileUrl);
            const isPdf =
              cert.fileType === 'application/pdf' ||
              (cert.fileUrl || '').toLowerCase().endsWith('.pdf');

            const openModal = () =>
              setPreviewItem({
                title: cert.title,
                subtitle: `${cert.issuer || ''}${cert.date ? ` · ${cert.date}` : ''}`,
                url: cert.fileUrl,
                type: cert.fileType,
                fileName: cert.fileName,
              });

            return (
              <motion.article
                key={cert.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.25) }}
                className="editorial-card flex flex-col justify-between overflow-hidden border-[1.5px]"
                style={{ borderColor: '#17191C', backgroundColor: 'var(--bg-surface)' }}
              >
                {/* Certificate Visual Preview (Uncropped Image or Live PDF Preview Card) */}
                {cert.fileUrl ? (
                  isPdf ? (
                    <button
                      type="button"
                      onClick={openModal}
                      className="group relative flex h-56 w-full flex-col justify-between border-b border-[#17191C]/15 p-5 text-left transition-colors hover:bg-[var(--accent-pale-blue)]"
                      style={{ backgroundColor: 'var(--bg-elevated)' }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="border border-[#17191C] bg-[#FF7657] px-2 py-0.5 font-mono text-[11px] font-bold text-[#17191C]">
                          PDF DOCUMENT
                        </span>
                        <Eye className="h-4 w-4 text-[#17191C] opacity-70 transition-opacity group-hover:opacity-100" />
                      </div>

                      <div className="my-auto flex items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#17191C] bg-white">
                          <FileText className="h-6 w-6 text-[#2457D6]" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-display text-sm font-bold text-[#17191C]">
                            {cert.fileName || `${cert.title}.pdf`}
                          </p>
                          <p className="mt-0.5 text-xs text-[#687080]">
                            Click to open responsive PDF viewer
                          </p>
                        </div>
                      </div>

                      <span className="font-mono text-[11px] font-medium text-[#2457D6]">
                        Open Certificate Preview →
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={openModal}
                      className="group relative flex h-56 w-full items-center justify-center overflow-hidden border-b border-[#17191C]/15 bg-[#F8F7F2] p-3 focus:outline-none"
                    >
                      {/* Uncropped original aspect ratio certificate image */}
                      <img
                        src={fileSrc}
                        alt={cert.title}
                        loading="lazy"
                        className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 border border-[#17191C] bg-white/95 px-2 py-1 text-[11px] font-semibold text-[#17191C] opacity-0 transition-opacity group-hover:opacity-100">
                        <Eye className="h-3 w-3" /> Zoom
                      </span>
                    </button>
                  )
                ) : (
                  <div
                    className="flex h-32 items-center justify-between border-b border-[#17191C]/15 px-5"
                    style={{ backgroundColor: 'var(--accent-pale-blue)' }}
                  >
                    <span className="font-mono text-xs font-semibold text-[#17191C]">
                      Credential Entry
                    </span>
                    <span className="border border-[#17191C] bg-white px-2 py-0.5 font-mono text-[11px] text-[#17191C]">
                      {cert.date || 'Verified'}
                    </span>
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold" style={{ color: 'var(--accent)' }}>
                        {cert.issuer}
                      </span>
                      {cert.date && (
                        <span className="font-mono" style={{ color: 'var(--text-secondary)' }}>
                          {cert.date}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 font-display text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                      {cert.title}
                    </h3>

                    {cert.description && (
                      <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {cert.description}
                      </p>
                    )}

                    {cert.credentialId && (
                      <p className="mt-2 font-mono text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                        ID: {cert.credentialId}
                      </p>
                    )}
                  </div>

                  <div
                    className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    {cert.fileUrl ? (
                      <button
                        type="button"
                        onClick={openModal}
                        className="inline-flex items-center gap-1.5 border border-[#17191C] bg-[var(--accent-lime)] px-3 py-1.5 text-xs font-bold text-[#17191C] transition-colors hover:bg-[#17191C] hover:text-white"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View Certificate
                      </button>
                    ) : (
                      <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        Certificate file pending upload
                      </span>
                    )}

                    {cert.credentialUrl && (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="editorial-link text-xs font-semibold"
                        style={{ color: 'var(--accent)' }}
                      >
                        Verify <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </motion.div>

      <MediaPreviewModal item={previewItem} onClose={() => setPreviewItem(null)} />
    </section>
  );
}
