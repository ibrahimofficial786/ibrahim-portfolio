import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';

export default function AboutSection() {
  const { portfolio } = usePortfolio();
  const about = portfolio?.about || {};

  return (
    <section id="about" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.45 }}
      >
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-medium" style={{ color: 'var(--accent)' }}>
              02 / About
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold sm:text-4xl" style={{ color: 'var(--text-primary)' }}>
              Curiosity meets engineering discipline.
            </h2>
          </div>
          <a
            href="#education"
            className="editorial-link text-sm font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            Academic background <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Editorial Split Spread */}
        <div
          className="grid overflow-hidden border-[1.5px] lg:grid-cols-12"
          style={{ borderColor: '#17191C', backgroundColor: 'var(--bg-surface)' }}
        >
          {/* Left Soft Mint Editorial Column */}
          <div
            className="flex flex-col justify-between border-b p-7 sm:p-9 lg:col-span-5 lg:border-b-0 lg:border-r"
            style={{ borderColor: '#17191C', backgroundColor: 'var(--accent-mint)' }}
          >
            <div>
              <span className="inline-block border border-[#17191C] bg-white px-2.5 py-1 font-mono text-xs font-semibold text-[#17191C]">
                Perspective
              </span>
              <h3 className="mt-5 font-display text-2xl font-bold leading-snug text-[#17191C] sm:text-[1.65rem]">
                {about.heading}
              </h3>
            </div>

            <div className="mt-8 space-y-2.5 border-t border-[#17191C]/20 pt-5 text-sm font-medium text-[#17191C]">
              <p>
                Explore my{' '}
                <a href="#skills" className="underline decoration-[#2457D6] decoration-2 underline-offset-4">
                  technical stack
                </a>{' '}
                or inspect{' '}
                <a href="#projects" className="underline decoration-[#FF7657] decoration-2 underline-offset-4">
                  hackathon builds
                </a>
                .
              </p>
            </div>
          </div>

          {/* Right Narrative & Margin Notes */}
          <div className="p-7 sm:p-9 lg:col-span-7">
            <div className="space-y-4 text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {(about.paragraphs || []).map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            {/* Clean Typographic Margin Index */}
            <div
              className="mt-8 grid gap-x-6 gap-y-5 border-t pt-6 sm:grid-cols-2"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              {(about.highlights || []).map((item, idx) => (
                <div key={item.id} className="flex items-start gap-3">
                  <span className="mt-0.5 font-mono text-xs font-semibold" style={{ color: 'var(--accent-coral)' }}>
                    0{idx + 1}
                  </span>
                  <div>
                    <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                      {item.label}
                    </p>
                    <p className="mt-0.5 font-display text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                      {item.value}
                    </p>
                    {item.detail && (
                      <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {item.detail}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
