import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  Code2,
  ExternalLink,
  FolderGit2,
  Github,
  Layers,
  X,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.jsx';
import { resolveAssetUrl } from '../lib/api.js';

function ProjectVisualFallback({ project, index }) {
  const codeTag = `PRJ-0${index + 1}`;
  return (
    <div
      className="relative flex h-48 w-full flex-col justify-between overflow-hidden border-b p-5"
      style={{
        borderColor: 'var(--border-subtle)',
        background:
          'radial-gradient(circle at 85% 20%, color-mix(in srgb, var(--accent) 22%, transparent), transparent 60%), var(--bg-elevated)',
      }}
    >
      <div className="bg-grid-architectural absolute inset-0 opacity-60" />
      <div className="relative flex items-center justify-between">
        <span
          className="rounded-md border px-2 py-0.5 font-mono text-[10px] font-medium"
          style={{
            borderColor: 'var(--border-subtle)',
            background: 'var(--bg-surface)',
            color: 'var(--text-secondary)',
          }}
        >
          {codeTag}
        </span>
        <div className="flex items-center gap-2">
          {project.category && (
            <span className="font-mono text-[10px]" style={{ color: 'var(--accent-secondary)' }}>
              {project.category}
            </span>
          )}
          {project.year && (
            <span className="font-mono text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              {project.year}
            </span>
          )}
        </div>
      </div>

      <div className="relative my-auto flex items-center gap-3">
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border"
          style={{
            borderColor: 'color-mix(in srgb, var(--accent-secondary) 45%, transparent)',
            background: 'color-mix(in srgb, var(--accent) 14%, transparent)',
            color: 'var(--accent-secondary)',
          }}
        >
          <Layers className="h-6 w-6" />
        </div>
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
            {project.title}
          </p>
          {project.subtitle && (
            <p className="truncate text-xs" style={{ color: 'var(--text-secondary)' }}>
              {project.subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="relative flex items-center gap-2 font-mono text-[10px]" style={{ color: 'var(--text-secondary)' }}>
        <Code2 className="h-3.5 w-3.5" style={{ color: 'var(--accent-secondary)' }} />
        <span className="truncate">
          {(project.technologies || []).slice(0, 3).join(' · ') || 'Engineering Solution'}
        </span>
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

  return (
    <section id="projects" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg border"
              style={{
                borderColor: 'color-mix(in srgb, var(--accent-secondary) 40%, transparent)',
                background: 'color-mix(in srgb, var(--accent) 12%, transparent)',
                color: 'var(--accent-secondary)',
              }}
            >
              <FolderGit2 className="h-4 w-4" />
            </span>
            <div>
              <p className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--accent-secondary)' }}>
                03 // Featured Projects
              </p>
              <h2 className="font-display text-2xl font-bold sm:text-3xl" style={{ color: 'var(--text-primary)' }}>
                Selected Engineering &amp; AI Work
              </h2>
            </div>
          </div>
          <span className="hidden font-mono text-xs sm:inline-block" style={{ color: 'var(--text-secondary)' }}>
            {projects.length} {projects.length === 1 ? 'Project' : 'Projects'}
          </span>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, idx) => {
            const imgSrc = resolveAssetUrl(project.imageUrl);
            return (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: Math.min(idx * 0.06, 0.25) }}
                className="surface-card group flex flex-col overflow-hidden rounded-2xl hover:-translate-y-1"
              >
                {imgSrc ? (
                  <div
                    className="relative h-48 w-full cursor-pointer overflow-hidden border-b"
                    style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
                    onClick={() => setSelectedProject(project)}
                  >
                    <img
                      src={imgSrc}
                      alt={`${project.title} preview`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute right-3 top-3 flex items-center gap-1.5">
                      {project.category && (
                        <span className="glass-panel rounded-md px-2 py-0.5 font-mono text-[10px]">
                          {project.category}
                        </span>
                      )}
                      {project.year && (
                        <span className="glass-panel rounded-md px-2 py-0.5 font-mono text-[10px]">
                          {project.year}
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="w-full text-left focus:outline-none"
                  >
                    <ProjectVisualFallback project={project} index={idx} />
                  </button>
                )}

                <div className="flex flex-1 flex-col p-6">
                  {project.achievement && (
                    <div
                      className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium"
                      style={{
                        borderColor: 'color-mix(in srgb, var(--accent-secondary) 40%, transparent)',
                        background: 'color-mix(in srgb, var(--accent) 12%, transparent)',
                        color: 'var(--accent-secondary)',
                      }}
                    >
                      <Award className="h-3 w-3 shrink-0" />
                      <span>{project.achievement}</span>
                    </div>
                  )}

                  <h3 className="font-display text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                    {project.title}
                  </h3>
                  {project.subtitle && (
                    <p className="mt-0.5 text-xs font-medium" style={{ color: 'var(--accent-secondary)' }}>
                      {project.subtitle}
                    </p>
                  )}

                  <p className="mt-3 line-clamp-4 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {project.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {(project.technologies || []).map((tech, tIdx) => (
                      <span
                        key={tIdx}
                        className="rounded-md border px-2 py-0.5 font-mono text-[11px]"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          backgroundColor: 'var(--bg-elevated)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div
                    className="mt-6 flex items-center justify-between border-t pt-4"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <div className="flex items-center gap-2">
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-white/[0.05]"
                          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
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
                          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90"
                          style={{ backgroundColor: 'var(--accent)' }}
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Demo
                        </a>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="inline-flex items-center gap-1 text-xs font-medium transition-colors hover:underline"
                      style={{ color: 'var(--accent-secondary)' }}
                    >
                      Details
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </motion.div>

      {/* Project Detail Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedProject.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="surface-card max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 font-mono text-xs" style={{ color: 'var(--accent-secondary)' }}>
                  {selectedProject.category && <span>{selectedProject.category}</span>}
                  {selectedProject.category && selectedProject.year && <span>·</span>}
                  {selectedProject.year && <span>{selectedProject.year}</span>}
                </div>
                <h3 className="mt-1 font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                  {selectedProject.title}
                </h3>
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
                className="rounded-lg border p-2 transition-colors hover:bg-white/[0.06]"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {selectedProject.imageUrl && (
              <div className="mt-5 overflow-hidden rounded-xl border" style={{ borderColor: 'var(--border-subtle)' }}>
                <img
                  src={resolveAssetUrl(selectedProject.imageUrl)}
                  alt={selectedProject.title}
                  className="max-h-72 w-full object-cover"
                />
              </div>
            )}

            {selectedProject.achievement && (
              <div
                className="mt-5 inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium"
                style={{
                  borderColor: 'color-mix(in srgb, var(--accent-secondary) 45%, transparent)',
                  background: 'color-mix(in srgb, var(--accent) 12%, transparent)',
                  color: 'var(--accent-secondary)',
                }}
              >
                <Award className="h-4 w-4" />
                {selectedProject.achievement}
              </div>
            )}

            <p className="mt-5 text-sm leading-relaxed sm:text-base" style={{ color: 'var(--text-secondary)' }}>
              {selectedProject.description}
            </p>

            <div className="mt-6">
              <p className="mb-2 font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                Technologies
              </p>
              <div className="flex flex-wrap gap-2">
                {(selectedProject.technologies || []).map((t, idx) => (
                  <span
                    key={idx}
                    className="rounded-lg border px-2.5 py-1 font-mono text-xs"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--text-primary)',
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
                  className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors hover:bg-white/[0.05]"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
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
                  className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-white"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  <ExternalLink className="h-4 w-4" />
                  Open Live Demo
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
