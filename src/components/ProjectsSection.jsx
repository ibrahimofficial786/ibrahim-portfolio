import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Award, Github, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { resolveAssetUrl } from '../lib/api.js';

function ProjectVisual({ project, index, tall = false }) {
  const imgSrc = resolveAssetUrl(project.imageUrl);
  const bgTints = ['var(--accent-pale-blue)', 'var(--accent-lime)', 'var(--accent-mint)'];
  const tint = bgTints[index % bgTints.length];

  if (imgSrc) {
    return (
      <div
        className={`relative w-full overflow-hidden border-b border-[#17191C]/15 ${
          tall ? 'h-64 lg:h-full lg:border-b-0 lg:border-r' : 'h-56'
        }`}
        style={{ backgroundColor: 'var(--bg-elevated)' }}
      >
        <img
          src={imgSrc}
          alt={`${project.title} preview`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex w-full flex-col justify-between overflow-hidden border-b border-[#17191C]/15 p-6 sm:p-8 ${
        tall ? 'min-h-[260px] lg:h-full lg:border-b-0 lg:border-r' : 'h-56'
      }`}
      style={{ backgroundColor: tint, color: '#17191C' }}
    >
      <div className="flex items-center justify-between font-mono text-xs">
        <span className="border border-[#17191C] bg-white px-2 py-0.5 font-semibold">
          0{index + 1}
        </span>
        {project.year && <span className="font-semibold">{project.year}</span>}
      </div>

      <div className="my-auto py-4">
        {project.category && (
          <p className="font-mono text-xs uppercase tracking-wider opacity-75">{project.category}</p>
        )}
        <h4 className="mt-1 font-display text-2xl font-bold leading-tight sm:text-3xl">
          {project.title}
        </h4>
        {project.subtitle && <p className="mt-1 text-xs font-medium opacity-80">{project.subtitle}</p>}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(project.technologies || []).slice(0, 4).map((t, i) => (
          <span key={i} className="border border-[#17191C]/30 bg-white/80 px-2 py-0.5 font-mono text-[11px]">
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function ProjectsSection() {
  const { portfolio } = usePortfolio();
  const projects = useMemo(
    () => (portfolio?.projects || []).filter((p) => p.published !== false),
    [portfolio?.projects]
  );
  const [selectedProject, setSelectedProject] = useState(null);

  const featured = projects[0];
  const secondary = projects.slice(1);

  return (
    <section id="projects" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.45 }}
      >
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-medium" style={{ color: 'var(--accent)' }}>
              04 / Selected Projects
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold sm:text-4xl" style={{ color: 'var(--text-primary)' }}>
              Ideas engineered into prototypes.
            </h2>
          </div>
          <span className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
            {projects.length} Published {projects.length === 1 ? 'Work' : 'Works'}
          </span>
        </div>

        <div className="space-y-8">
          {/* 01 Featured Wide Editorial Spread — Top-Right Circular Arrow Action */}
          {featured && (
            <article
              className="editorial-card group relative grid overflow-hidden border-[1.5px] lg:grid-cols-12"
              style={{ borderColor: '#17191C', backgroundColor: 'var(--bg-surface)' }}
            >
              <div className="lg:col-span-7">
                <ProjectVisual project={featured} index={0} tall />
              </div>

              <div className="relative flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
                {/* Circular Corner Arrow Button */}
                <button
                  type="button"
                  onClick={() => setSelectedProject(featured)}
                  aria-label={`Inspect ${featured.title}`}
                  className="absolute right-6 top-6 flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-[#17191C] transition-all duration-200 group-hover:rotate-45 group-hover:bg-[#17191C] group-hover:text-white"
                  style={{ backgroundColor: 'var(--accent-lime)', color: '#17191C' }}
                >
                  <ArrowUpRight className="h-5 w-5" />
                </button>

                <div className="pr-14">
                  {featured.achievement && (
                    <span
                      className="mb-3 inline-flex items-center gap-1.5 border border-[#17191C] px-2.5 py-1 text-xs font-semibold text-[#17191C]"
                      style={{ backgroundColor: 'var(--accent-coral)' }}
                    >
                      <Award className="h-3.5 w-3.5" />
                      {featured.achievement}
                    </span>
                  )}

                  <h3 className="font-display text-2xl font-bold sm:text-3xl" style={{ color: 'var(--text-primary)' }}>
                    {featured.title}
                  </h3>
                  {featured.subtitle && (
                    <p className="mt-1 text-sm font-medium" style={{ color: 'var(--accent)' }}>
                      {featured.subtitle}
                    </p>
                  )}
                  <p className="mt-4 text-sm leading-relaxed sm:text-base" style={{ color: 'var(--text-secondary)' }}>
                    {featured.description}
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t pt-5" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(featured)}
                      className="editorial-link text-sm font-bold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      Project details <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    {featured.githubUrl && (
                      <a
                        href={featured.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="editorial-link text-xs font-medium"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        GitHub <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                  {featured.demoUrl && (
                    <a
                      href={featured.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="border border-[#17191C] px-3 py-1.5 text-xs font-semibold text-white"
                      style={{ backgroundColor: 'var(--accent)' }}
                    >
                      Live Demo ↗
                    </a>
                  )}
                </div>
              </div>
            </article>
          )}

          {/* Secondary Asymmetric Grid (5/7 alternating proportions & distinct button placements) */}
          {secondary.length > 0 && (
            <div className="grid gap-6 lg:grid-cols-12">
              {secondary.map((project, sIdx) => {
                const index = sIdx + 1;
                const isWide = sIdx % 2 === 1;
                const colClass = isWide ? 'lg:col-span-7' : 'lg:col-span-5';

                return (
                  <article
                    key={project.id}
                    className={`editorial-card group flex flex-col justify-between overflow-hidden border-[1.5px] ${colClass}`}
                    style={{
                      borderColor: '#17191C',
                      backgroundColor: isWide ? 'var(--accent-pale-blue)' : 'var(--bg-surface)',
                    }}
                  >
                    <div>
                      <ProjectVisual project={project} index={index} />

                      <div className="p-6 sm:p-7">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                            0{index + 1} · {project.category || 'Engineering'}
                          </span>
                          {project.achievement && (
                            <span
                              className="inline-flex items-center gap-1 border border-[#17191C] px-2.5 py-0.5 text-[11px] font-semibold text-[#17191C]"
                              style={{ backgroundColor: 'var(--accent-lime)' }}
                            >
                              <Award className="h-3 w-3" />
                              {project.achievement}
                            </span>
                          )}
                        </div>

                        <h3 className="font-display text-2xl font-bold" style={{ color: isWide ? '#17191C' : 'var(--text-primary)' }}>
                          {project.title}
                        </h3>
                        {project.subtitle && (
                          <p className="mt-1 text-xs font-medium" style={{ color: isWide ? '#2457D6' : 'var(--accent)' }}>
                            {project.subtitle}
                          </p>
                        )}
                        <p className="mt-3 text-sm leading-relaxed" style={{ color: isWide ? '#333842' : 'var(--text-secondary)' }}>
                          {project.description}
                        </p>
                      </div>
                    </div>

                    {/* Distinct Action Layouts per Card Position */}
                    {isWide ? (
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="flex w-full items-center justify-between border-t border-[#17191C] bg-white px-6 py-4 text-left text-sm font-bold text-[#17191C] transition-colors hover:bg-[#17191C] hover:text-white sm:px-7"
                      >
                        <span>Inspect {project.title} Architecture</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </button>
                    ) : (
                      <div
                        className="flex items-center justify-between gap-3 border-t px-6 py-4 sm:px-7"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          className="inline-flex items-center gap-2 border-[1.5px] border-[#17191C] px-3.5 py-2 text-xs font-bold transition-colors hover:bg-[#17191C] hover:text-white"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          View Details
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>

                        <div className="flex items-center gap-3 opacity-85 transition-opacity group-hover:opacity-100">
                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`${project.title} GitHub`}
                              className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                              style={{ color: 'var(--text-primary)' }}
                            >
                              <Github className="h-3.5 w-3.5" />
                              Code
                            </a>
                          )}
                          {project.demoUrl && (
                            <a
                              href={project.demoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs font-semibold underline"
                              style={{ color: 'var(--accent)' }}
                            >
                              Demo ↗
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>

      {/* Project Detail Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedProject.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17191C]/75 p-4 backdrop-blur-sm"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border-[1.5px] border-[#17191C] p-6 shadow-2xl sm:p-8"
            style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b pb-4" style={{ borderColor: 'var(--border-subtle)' }}>
              <div>
                <div className="flex items-center gap-2 font-mono text-xs" style={{ color: 'var(--accent)' }}>
                  {selectedProject.category && <span>{selectedProject.category}</span>}
                  {selectedProject.year && <span>· {selectedProject.year}</span>}
                </div>
                <h3 className="mt-1 font-display text-2xl font-bold sm:text-3xl">{selectedProject.title}</h3>
                {selectedProject.subtitle && (
                  <p className="mt-1 text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                    {selectedProject.subtitle}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="flex h-9 w-9 items-center justify-center border border-[#17191C] hover:bg-[#17191C] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {selectedProject.imageUrl && (
              <div className="mt-5 overflow-hidden border border-[#17191C]/15">
                <img
                  src={resolveAssetUrl(selectedProject.imageUrl)}
                  alt={selectedProject.title}
                  className="max-h-80 w-full object-contain bg-[var(--bg-elevated)]"
                />
              </div>
            )}

            {selectedProject.achievement && (
              <div
                className="mt-5 inline-flex items-center gap-2 border border-[#17191C] px-3 py-1.5 text-xs font-semibold text-[#17191C]"
                style={{ backgroundColor: 'var(--accent-lime)' }}
              >
                <Award className="h-4 w-4" />
                {selectedProject.achievement}
              </div>
            )}

            <p className="mt-5 text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {selectedProject.description}
            </p>

            <div className="mt-6">
              <p className="mb-2 font-mono text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                Technologies
              </p>
              <div className="flex flex-wrap gap-2">
                {(selectedProject.technologies || []).map((t, idx) => (
                  <span
                    key={idx}
                    className="border px-2.5 py-1 font-mono text-xs"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      backgroundColor: 'var(--bg-elevated)',
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3 border-t pt-5" style={{ borderColor: 'var(--border-subtle)' }}>
              {selectedProject.githubUrl && (
                <a
                  href={selectedProject.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 border-[1.5px] border-[#17191C] px-4 py-2 text-sm font-semibold hover:bg-[#17191C] hover:text-white"
                >
                  <Github className="h-4 w-4" />
                  View Repository
                </a>
              )}
              {selectedProject.demoUrl && (
                <a
                  href={selectedProject.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 border-[1.5px] border-[#17191C] px-4 py-2 text-sm font-semibold text-white"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  Open Live Demo <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
