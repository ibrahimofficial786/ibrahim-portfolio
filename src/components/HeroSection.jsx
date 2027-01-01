import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Cpu,
  Download,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';

export default function HeroSection() {
  const { portfolio } = usePortfolio();
  const { profile, social } = portfolio;
  const roles =
    Array.isArray(profile?.cyclingRoles) && profile.cyclingRoles.length > 0
      ? profile.cyclingRoles
      : ['AI/ML Enthusiast', 'Python Developer', 'Problem Solver', 'Technology Innovator'];

  const [roleIndex, setRoleIndex] = useState(0);
  const [resumeNotice, setResumeNotice] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % roles.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [roles.length]);

  const resumeUrl = profile?.resumeUrl;
  const resumeDownloadUrl = resumeUrl
    ? resumeUrl.startsWith('/uploads/')
      ? `${resumeUrl}?download=1`
      : resumeUrl
    : '';

  const handleResumeClick = (e) => {
    if (!resumeDownloadUrl) {
      e.preventDefault();
      setResumeNotice(true);
      setTimeout(() => setResumeNotice(false), 4500);
    }
  };

  return (
    <section
      id="top"
      className="relative mx-auto max-w-6xl px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:px-8 lg:pb-28 lg:pt-24"
    >
      <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left: Editorial Hero Content */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          className="lg:col-span-7"
        >
          {/* Availability Pill */}
          {profile?.availability && (
            <div
              className="mb-6 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium"
              style={{
                borderColor: 'var(--border-subtle)',
                background: 'var(--bg-surface)',
                color: 'var(--text-secondary)',
              }}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor: 'var(--accent)',
                  boxShadow: '0 0 10px var(--accent)',
                }}
              />
              <span>{profile.availability}</span>
            </div>
          )}

          {/* Cycling Role Tagline */}
          <div className="mb-3 flex h-7 items-center gap-2 font-mono text-xs sm:text-sm">
            <span style={{ color: 'var(--accent-secondary)' }}>&gt;_</span>
            <AnimatePresence mode="wait">
              <motion.span
                key={roles[roleIndex]}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28 }}
                className="font-medium tracking-wide"
                style={{ color: 'var(--accent-secondary)' }}
              >
                {roles[roleIndex]}
              </motion.span>
            </AnimatePresence>
          </div>

          {/* Name */}
          <h1
            className="font-display text-4xl font-bold tracking-tight sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]"
            style={{ color: 'var(--text-primary)' }}
          >
            {profile?.name || 'Syed Ibrahim Khaleel'}
          </h1>

          {/* Headline */}
          <p
            className="mt-3 font-display text-lg font-medium sm:text-xl"
            style={{ color: 'var(--text-secondary)' }}
          >
            {profile?.headline || 'AI & ML Engineer | Developer | Innovator'}
          </p>

          {/* Introduction */}
          <p
            className="mt-5 max-w-2xl text-base leading-relaxed sm:text-[1.0625rem]"
            style={{ color: 'var(--text-secondary)' }}
          >
            {profile?.intro}
          </p>

          {/* Location */}
          {profile?.location && (
            <div
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              <MapPin className="h-3.5 w-3.5" style={{ color: 'var(--accent-secondary)' }} />
              <span>{profile.location}</span>
            </div>
          )}

          {/* Primary CTAs */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:brightness-110 active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--accent)',
                boxShadow: '0 8px 28px var(--accent-glow)',
              }}
            >
              View My Projects
              <ArrowRight className="h-4 w-4" />
            </a>

            <a
              href={resumeDownloadUrl || '#contact'}
              download={resumeDownloadUrl ? profile?.resumeFileName || 'Syed_Ibrahim_Khaleel_Resume.pdf' : undefined}
              onClick={handleResumeClick}
              className="inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition-all hover:bg-white/[0.04]"
              style={{
                borderColor: 'var(--border-subtle)',
                background: 'var(--bg-surface)',
                color: 'var(--text-primary)',
              }}
            >
              <Download className="h-4 w-4" style={{ color: 'var(--accent-secondary)' }} />
              Download Resume
            </a>

            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition-all hover:bg-white/[0.04]"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              Contact Me
            </a>
          </div>

          {resumeNotice && (
            <p
              className="mt-3 rounded-lg border px-3 py-2 text-xs"
              style={{
                borderColor: 'color-mix(in srgb, var(--accent) 40%, transparent)',
                background: 'color-mix(in srgb, var(--accent) 10%, transparent)',
                color: 'var(--text-primary)',
              }}
            >
              No resume file is uploaded yet. Upload your PDF resume in the Admin Dashboard under Profile &amp; Hero.
            </p>
          )}

          {/* Social Links */}
          <div className="mt-8 flex items-center gap-3">
            <span className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
              Connect
            </span>
            <div className="h-px w-6" style={{ backgroundColor: 'var(--border-subtle)' }} />
            <div className="flex items-center gap-2">
              {social?.github && (
                <a
                  href={social.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub Profile"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border transition-all hover:-translate-y-0.5"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    background: 'var(--bg-surface)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <Github className="h-4 w-4" />
                </a>
              )}
              {social?.linkedin && (
                <a
                  href={social.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn Profile"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border transition-all hover:-translate-y-0.5"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    background: 'var(--bg-surface)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <Linkedin className="h-4 w-4" />
                </a>
              )}
              {social?.email && (
                <a
                  href={`mailto:${social.email}`}
                  aria-label="Send Email"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border transition-all hover:-translate-y-0.5"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    background: 'var(--bg-surface)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <Mail className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </motion.div>

        {/* Right: Profile Frame Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
          className="lg:col-span-5"
        >
          <div className="relative mx-auto max-w-sm">
            {/* Subtle outer halo */}
            <div
              className="absolute -inset-3 rounded-3xl opacity-50 blur-2xl"
              style={{ background: 'var(--accent-glow)' }}
              aria-hidden="true"
            />

            <div className="surface-card relative overflow-hidden rounded-3xl p-4 shadow-2xl">
              <div className="relative aspect-[4/4.3] overflow-hidden rounded-2xl border" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}>
                {profile?.photoUrl ? (
                  <img
                    src={profile.photoUrl}
                    alt={`${profile.name} portrait`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-between p-6 text-center">
                    <div className="flex w-full items-center justify-between font-mono text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      <span>SYS // AI-ML</span>
                      <span>KEC · B.TECH</span>
                    </div>

                    <div className="my-auto flex flex-col items-center">
                      <div
                        className="mb-4 flex h-24 w-24 items-center justify-center rounded-2xl border shadow-inner"
                        style={{
                          borderColor: 'color-mix(in srgb, var(--accent) 45%, transparent)',
                          background: 'color-mix(in srgb, var(--accent) 14%, transparent)',
                        }}
                      >
                        <Cpu className="h-10 w-10" style={{ color: 'var(--accent-secondary)' }} />
                      </div>
                      <span className="font-display text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                        SIK
                      </span>
                      <span className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        Upload profile photo via Admin
                      </span>
                    </div>

                    <div className="grid w-full grid-cols-2 gap-2 text-left">
                      <div className="rounded-xl border px-3 py-2" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-surface)' }}>
                        <p className="font-mono text-[10px] uppercase" style={{ color: 'var(--text-secondary)' }}>
                          Specialization
                        </p>
                        <p className="mt-0.5 text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                          CSE (AI &amp; ML)
                        </p>
                      </div>
                      <div className="rounded-xl border px-3 py-2" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-surface)' }}>
                        <p className="font-mono text-[10px] uppercase" style={{ color: 'var(--text-secondary)' }}>
                          Recognition
                        </p>
                        <p className="mt-0.5 text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                          Top 120 · 3rd Prize
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer strip inside portrait card */}
              <div className="mt-3.5 flex items-center justify-between px-1">
                <div>
                  <p className="font-display text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {profile?.name}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Kuppam Engineering College
                  </p>
                </div>
                <span
                  className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium"
                  style={{
                    borderColor: 'color-mix(in srgb, var(--accent) 40%, transparent)',
                    background: 'color-mix(in srgb, var(--accent) 12%, transparent)',
                    color: 'var(--accent-secondary)',
                  }}
                >
                  <Sparkles className="h-3 w-3" />
                  AI / ML
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
