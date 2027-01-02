import { motion } from 'framer-motion';
import { GraduationCap, MapPin } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';

export default function EducationSection() {
  const { portfolio } = usePortfolio();
  const education = portfolio?.education || [];

  return (
    <section id="education" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.45 }}
      >
        <div className="mb-10">
          <p className="font-mono text-xs font-medium" style={{ color: 'var(--accent)' }}>
            07 / Education
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold sm:text-4xl" style={{ color: 'var(--text-primary)' }}>
            Academic Foundation
          </h2>
        </div>

        <div className="space-y-6">
          {education.map((edu, idx) => (
            <div
              key={edu.id}
              className="grid overflow-hidden border-[1.5px] border-[#17191C] md:grid-cols-12"
              style={{ backgroundColor: 'var(--bg-surface)' }}
            >
              {/* Left Mint Accent Column */}
              <div
                className="flex flex-col justify-between border-b border-[#17191C] p-6 sm:p-8 md:col-span-4 md:border-b-0 md:border-r"
                style={{
                  backgroundColor: idx % 2 === 0 ? 'var(--accent-mint)' : 'var(--accent-pale-blue)',
                  color: '#17191C',
                }}
              >
                <div className="flex items-center justify-between">
                  <GraduationCap className="h-6 w-6" />
                  {edu.period && (
                    <span className="border border-[#17191C] bg-white px-2.5 py-0.5 font-mono text-xs font-semibold">
                      {edu.period}
                    </span>
                  )}
                </div>

                <div className="mt-8">
                  <h3 className="font-display text-2xl font-bold leading-tight">
                    {edu.institution}
                  </h3>
                  {edu.location && (
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium opacity-80">
                      <MapPin className="h-3.5 w-3.5" />
                      {edu.location}
                    </p>
                  )}
                </div>
              </div>

              {/* Right Details Column */}
              <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-8">
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="font-display text-xl font-bold sm:text-2xl" style={{ color: 'var(--text-primary)' }}>
                        {edu.degree}
                      </p>
                      {edu.field && (
                        <p className="mt-1 text-sm font-semibold" style={{ color: 'var(--accent)' }}>
                          {edu.field}
                        </p>
                      )}
                    </div>

                    {edu.cgpa && (
                      <div
                        className="border border-[#17191C] px-3.5 py-2 text-right"
                        style={{ backgroundColor: 'var(--bg-elevated)' }}
                      >
                        <p className="font-mono text-[10px] uppercase" style={{ color: 'var(--text-secondary)' }}>
                          Status / CGPA
                        </p>
                        <p className="font-display text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                          {edu.cgpa}
                        </p>
                      </div>
                    )}
                  </div>

                  {edu.details && (
                    <p
                      className="mt-5 border-t pt-4 text-sm leading-relaxed sm:text-base"
                      style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                    >
                      {edu.details}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
