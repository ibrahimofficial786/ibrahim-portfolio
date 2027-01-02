import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDownRight, ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { resolveAssetUrl } from '../lib/api.js';

export default function HeroSection() {
  const { portfolio } = usePortfolio();
  const { profile, social, projects } = portfolio;
  const roles =
    Array.isArray(profile?.cyclingRoles) && profile.cyclingRoles.length > 0
      ? profile.cyclingRoles
      : ['AI & Machine Learning', 'Software Development', 'Hackathon Builder', 'Continuous Learner'];

  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % roles.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [roles.length]);

  const photoSrc = resolveAssetUrl(profile?.photoUrl);
  const heroTitle = profile?.heroTitle || 'Building ideas into intelligent experiences.';
  const previewProjects = (projects || []).filter((p) => p.published !== false).slice(0, 3);

  return (
    <section
      id="top"
      className="relative mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14 lg:px-8 lg:pb-28 lg:pt-16"
    >
      {/* Top Studio Metadata Strip */}
      <div
        className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b pb-4 text-xs sm:mb-14"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-2.5">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: 'var(--accent-coral)' }}
            aria-hidden="true"
          />
          <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
            {profile?.availability || 'B.Tech CSE (AI & ML) · Kuppam Engineering College'}
          </span>
        </div>

        <div className="flex items-center gap-5">
          {profile?.location && (
            <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
              <MapPin className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              {profile.location}
            </span>
          )}
          <div className="hidden h-5 items-center font-mono text-xs sm:flex">
            <AnimatePresence mode="wait">
              <motion.span
                key={roles[roleIndex]}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="px-2 py-0.5 font-medium"
                style={{
                  backgroundColor: 'var(--accent-pale-blue)',
                  color: '#2457D6',
                }}
              >
                {roles[roleIndex]}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Asymmetrical Studio Composition */}
      <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left: Oversized Editorial Typography */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="lg:col-span-7"
        >
          <div className="mb-4">
            <p className="font-display text-lg font-bold sm:text-xl" style={{ color: 'var(--text-primary)' }}>
              {profile?.name || 'S Ibrahim Khaleel'}
            </p>
            <p className="mt-0.5 text-sm font-medium" style={{ color: 'var(--accent)' }}>
              {profile?.headline || 'AI & ML Engineering Student | Aspiring Software Developer'}
            </p>
          </div>

          <h1
            className="font-display text-4xl font-bold leading-[1.03] tracking-tight sm:text-6xl lg:text-[4.15rem]"
            style={{ color: 'var(--text-primary)' }}
          >
            {heroTitle.includes('intelligent') ? (
              <>
                {heroTitle.split('intelligent')[0]}
                <span
                  className="inline-block px-2"
                  style={{ backgroundColor: 'var(--accent-lime)', color: '#17191C' }}
                >
                  intelligent
                </span>
                {heroTitle.split('intelligent')[1]}
              </>
            ) : (
              heroTitle
            )}
          </h1>

          <p
            className="mt-6 max-w-xl text-base leading-relaxed sm:text-lg"
            style={{ color: 'var(--text-secondary)' }}
          >
            {profile?.intro}
          </p>

          {/* Primary Rectangular Offset Action + Integrated Text Links (NO conventional button row) */}
          <div className="mt-9 flex flex-col items-start gap-7 sm:flex-row sm:items-end sm:justify-between">
            <a
              href="#projects"
              className="btn-studio-offset group inline-flex items-center gap-3 border-[1.5px] border-[#17191C] px-6 py-3.5 text-sm font-semibold text-white"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <span>Explore Selected Projects</span>
              <ArrowDownRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>

            <div className="flex flex-wrap items-center gap-5 text-sm font-medium">
              {social?.github && (
                <a
                  href={social.github}
                  target="_blank"
                  rel="noreferrer"
                  className="editorial-link"
                  style={{ color: 'var(--text-primary)' }}
                >
                  GitHub <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
              {social?.linkedin && (
                <a
                  href={social.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="editorial-link"
                  style={{ color: 'var(--text-primary)' }}
                >
                  LinkedIn <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
              {social?.email && (
                <a
                  href={`mailto:${social.email}`}
                  className="editorial-link"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Email <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </motion.div>

        {/* Right: Studio Visual Block + Independently Positioned Secondary Contact Action */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08, ease: 'easeOut' }}
          className="lg:col-span-5"
        >
          <div className="relative mx-auto max-w-md lg:ml-auto">
            {/* Offset Pale Blue Architectural Backdrop */}
            <div
              className="absolute -right-3 -top-3 bottom-6 left-4 border-[1.5px]"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--accent-pale-blue)',
              }}
              aria-hidden="true"
            />

            {/* Main Studio Frame */}
            <div
              className="relative border-[1.5px] p-4"
              style={{
                borderColor: '#17191C',
                backgroundColor: 'var(--bg-surface)',
              }}
            >
              <div
                className="relative aspect-[4/4.2] overflow-hidden border"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
              >
                {photoSrc ? (
                  <img
                    src={photoSrc}
                    alt={`${profile?.name || 'S Ibrahim Khaleel'} portrait`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col justify-between p-6">
                    <div className="flex items-center justify-between font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                      <span>B.Tech CSE · AI &amp; ML</span>
                      <span>KEC</span>
                    </div>

                    <div className="my-auto">
                      <div
                        className="inline-flex h-20 w-20 items-center justify-center border-[1.5px] border-[#17191C] font-display text-2xl font-bold"
                        style={{ backgroundColor: 'var(--accent-lime)', color: '#17191C' }}
                      >
                        SIK
                      </div>
                      <p className="mt-4 font-display text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                        {profile?.name || 'S Ibrahim Khaleel'}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        Upload your portrait photo in the Admin Dashboard under Personal Information.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="border p-2.5" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--accent-mint)' }}>
                        <p className="font-mono text-[10px] text-[#17191C]/70">Focus</p>
                        <p className="text-xs font-bold text-[#17191C]">AI &amp; ML Systems</p>
                      </div>
                      <div className="border p-2.5" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--accent-pale-blue)' }}>
                        <p className="font-mono text-[10px] text-[#17191C]/70">Projects</p>
                        <p className="text-xs font-bold text-[#17191C]">Hackathon Built</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Independently Positioned Secondary CTA (anchored to right corner of visual frame) */}
              <div className="mt-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                    Have a problem to solve?
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Open to collaboration &amp; learning
                  </p>
                </div>

                <a
                  href="#contact"
                  className="group inline-flex shrink-0 items-center gap-2 border-[1.5px] border-[#17191C] px-4 py-2.5 text-xs font-bold transition-colors hover:bg-[#17191C] hover:text-white"
                  style={{ backgroundColor: 'var(--accent-lime)', color: '#17191C' }}
                >
                  <span>Contact</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </a>
              </div>
            </div>

            {/* Floating Project Reference Strip */}
            {previewProjects.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {previewProjects.map((proj, idx) => (
                  <a
                    key={proj.id}
                    href="#projects"
                    className="inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-medium transition-colors hover:border-[#17191C]"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <span className="font-mono text-[10px]" style={{ color: 'var(--accent-coral)' }}>
                      0{idx + 1}
                    </span>
                    <span className="truncate max-w-[140px]">{proj.title}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
