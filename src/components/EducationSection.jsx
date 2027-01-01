import { motion } from 'framer-motion';
import { GraduationCap, MapPin } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';

export default function EducationSection() {
  const { portfolio } = usePortfolio();
  const education = portfolio?.education || [];

  return (
    <section id="education" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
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
            <GraduationCap className="h-4 w-4" />
          </span>
          <div>
            <p className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--accent-secondary)' }}>
              06 // Education
            </p>
            <h2 className="font-display text-2xl font-bold sm:text-3xl" style={{ color: 'var(--text-primary)' }}>
              Academic Foundation
            </h2>
          </div>
        </div>

        <div className="space-y-5">
          {education.map((edu) => (
            <div
              key={edu.id}
              className="surface-card relative overflow-hidden rounded-2xl p-6 sm:p-8"
            >
              <div
                className="absolute inset-y-0 left-0 w-1"
                style={{ background: 'linear-gradient(to bottom, var(--accent), var(--accent-secondary))' }}
                aria-hidden="true"
              />

              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <span
                    className="inline-block rounded-md px-2.5 py-1 font-mono text-xs font-medium"
                    style={{
                      background: 'color-mix(in srgb, var(--accent) 12%, transparent)',
                      color: 'var(--accent-secondary)',
                    }}
                  >
                    {edu.period}
                  </span>
                  <h3 className="mt-3 font-display text-xl font-bold sm:text-2xl" style={{ color: 'var(--text-primary)' }}>
                    {edu.institution}
                  </h3>
                  <p className="mt-1 text-base font-medium" style={{ color: 'var(--text-primary)' }}>
                    {edu.degree}
                  </p>
                  <p className="mt-0.5 text-sm font-medium" style={{ color: 'var(--accent-secondary)' }}>
                    {edu.field}
                  </p>
                </div>

                <div className="flex flex-col gap-2 sm:items-end">
                  {edu.cgpa && (
                    <div
                      className="rounded-xl border px-4 py-2 text-left sm:text-right"
                      style={{
                        borderColor: 'var(--border-subtle)',
                        backgroundColor: 'var(--bg-elevated)',
                      }}
                    >
                      <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                        CGPA / Status
                      </p>
                      <p className="font-display text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                        {edu.cgpa}
                      </p>
                    </div>
                  )}
                  {edu.location && (
                    <span className="inline-flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                      <MapPin className="h-3.5 w-3.5" />
                      {edu.location}
                    </span>
                  )}
                </div>
              </div>

              {edu.details && (
                <p
                  className="mt-5 border-t pt-4 text-sm leading-relaxed"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                >
                  {edu.details}
                </p>
              )}
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
