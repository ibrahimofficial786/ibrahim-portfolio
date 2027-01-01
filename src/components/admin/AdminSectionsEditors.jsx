import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  KeyRound,
  Mail,
  MailOpen,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { THEME_PRESETS } from '../../../shared/defaultPortfolio.js';
import {
  changeAdminPassword,
  deleteContactMessage,
  fetchContactMessages,
  setMessageReadStatus,
} from '../../lib/api.js';
import { AdminCard, Field, FileUploadControl, TextArea } from './AdminInputs.jsx';

const makeId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

export function ProfileEditor({ draft, setDraft, backendConnected, localEditingMode }) {
  const profile = draft.profile;
  const updateProfile = (patch) =>
    setDraft((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));

  return (
    <div className="space-y-6">
      <AdminCard title="Identity & Hero Section" subtitle="Control your public headline, animated roles, and intro.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Full Name"
            value={profile.name}
            onChange={(v) => updateProfile({ name: v })}
          />
          <Field
            label="Professional Headline"
            value={profile.headline}
            onChange={(v) => updateProfile({ headline: v })}
          />
          <Field
            label="Location"
            value={profile.location}
            onChange={(v) => updateProfile({ location: v })}
          />
          <Field
            label="Availability Badge"
            value={profile.availability}
            onChange={(v) => updateProfile({ availability: v })}
          />
        </div>

        <div className="mt-4">
          <TextArea
            label="Hero Introduction"
            rows={3}
            value={profile.intro}
            onChange={(v) => updateProfile({ intro: v })}
          />
        </div>

        <div className="mt-4">
          <Field
            label="Animated Cycling Roles (comma-separated)"
            value={(profile.cyclingRoles || []).join(', ')}
            onChange={(v) =>
              updateProfile({
                cyclingRoles: v
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
            hint="Cycles subtly above your name in the Hero section."
          />
        </div>
      </AdminCard>

      <AdminCard title="Profile Photograph & Resume" subtitle="Upload or replace your portrait photo and downloadable PDF resume.">
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="space-y-3">
            <FileUploadControl
              label="Profile Photo (PNG, JPG, WEBP)"
              accept="image/*"
              currentUrl={profile.photoUrl}
              backendConnected={backendConnected}
              localEditingMode={localEditingMode}
              onUploaded={(res) => updateProfile({ photoUrl: res.url })}
              onClear={() => updateProfile({ photoUrl: '' })}
            />
            {profile.photoUrl && (
              <img
                src={profile.photoUrl}
                alt="Profile preview"
                className="h-32 w-32 rounded-2xl border object-cover"
                style={{ borderColor: 'var(--border-subtle)' }}
              />
            )}
          </div>

          <div className="space-y-3">
            <FileUploadControl
              label="Resume (PDF recommended)"
              accept=".pdf,application/pdf"
              currentUrl={profile.resumeUrl}
              currentName={profile.resumeFileName}
              backendConnected={backendConnected}
              localEditingMode={localEditingMode}
              onUploaded={(res) =>
                updateProfile({ resumeUrl: res.url, resumeFileName: res.fileName })
              }
              onClear={() => updateProfile({ resumeUrl: '', resumeFileName: '' })}
            />
          </div>
        </div>
      </AdminCard>
    </div>
  );
}

export function AboutEditor({ draft, setDraft }) {
  const about = draft.about;
  const updateAbout = (patch) =>
    setDraft((prev) => ({ ...prev, about: { ...prev.about, ...patch } }));

  return (
    <div className="space-y-6">
      <AdminCard title="About Me Narrative" subtitle="Customize your introduction and core highlight cards.">
        <div className="space-y-4">
          <Field
            label="Section Heading"
            value={about.heading}
            onChange={(v) => updateAbout({ heading: v })}
          />
          <TextArea
            label="Bio Paragraphs (separate paragraphs with a blank line)"
            rows={7}
            value={(about.paragraphs || []).join('\n\n')}
            onChange={(v) =>
              updateAbout({
                paragraphs: v
                  .split(/\n\s*\n/)
                  .map((p) => p.trim())
                  .filter(Boolean),
              })
            }
          />
        </div>
      </AdminCard>

      <AdminCard
        title="About Highlight Cards"
        actions={
          <button
            type="button"
            onClick={() =>
              updateAbout({
                highlights: [
                  ...(about.highlights || []),
                  { id: makeId('hl'), label: 'New Metric', value: 'Value', detail: 'Short context' },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-white"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <Plus className="h-3.5 w-3.5" />
            Add Highlight
          </button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {(about.highlights || []).map((item, idx) => (
            <div
              key={item.id}
              className="space-y-3 rounded-xl border p-4"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs" style={{ color: 'var(--accent-secondary)' }}>
                  Highlight #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateAbout({
                      highlights: about.highlights.filter((h) => h.id !== item.id),
                    })
                  }
                  className="text-rose-400 hover:text-rose-300"
                  aria-label="Remove highlight"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <Field
                label="Label"
                value={item.label}
                onChange={(v) =>
                  updateAbout({
                    highlights: about.highlights.map((h) =>
                      h.id === item.id ? { ...h, label: v } : h
                    ),
                  })
                }
              />
              <Field
                label="Value"
                value={item.value}
                onChange={(v) =>
                  updateAbout({
                    highlights: about.highlights.map((h) =>
                      h.id === item.id ? { ...h, value: v } : h
                    ),
                  })
                }
              />
              <Field
                label="Detail"
                value={item.detail}
                onChange={(v) =>
                  updateAbout({
                    highlights: about.highlights.map((h) =>
                      h.id === item.id ? { ...h, detail: v } : h
                    ),
                  })
                }
              />
            </div>
          ))}
        </div>
      </AdminCard>
    </div>
  );
}

export function SkillsEditor({ draft, setDraft }) {
  const skills = draft.skills || [];
  const setSkills = (next) => setDraft((prev) => ({ ...prev, skills: next }));

  const addSkill = () => {
    setSkills([
      ...skills,
      { id: makeId('sk'), name: 'New Skill', category: 'AI & ML', proficiency: 70 },
    ]);
  };

  return (
    <AdminCard
      title="Technical Skills"
      subtitle="Keep proficiency honest and up to date as you grow."
      actions={
        <button
          type="button"
          onClick={addSkill}
          className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          <Plus className="h-3.5 w-3.5" />
          Add Skill
        </button>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {skills.map((skill) => (
          <div
            key={skill.id}
            className="space-y-3 rounded-xl border p-4"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs" style={{ color: 'var(--accent-secondary)' }}>
                {skill.name || 'Skill'}
              </span>
              <button
                type="button"
                onClick={() => setSkills(skills.filter((s) => s.id !== skill.id))}
                className="text-rose-400 hover:text-rose-300"
                aria-label="Delete skill"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                label="Skill Name"
                value={skill.name}
                onChange={(v) =>
                  setSkills(skills.map((s) => (s.id === skill.id ? { ...s, name: v } : s)))
                }
              />
              <Field
                label="Category"
                value={skill.category}
                onChange={(v) =>
                  setSkills(skills.map((s) => (s.id === skill.id ? { ...s, category: v } : s)))
                }
              />
            </div>
            <div>
              <div className="mb-1 flex justify-between text-xs" style={{ color: 'var(--text-secondary)' }}>
                <span>Proficiency</span>
                <span className="font-mono">{skill.proficiency}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={skill.proficiency}
                onChange={(e) =>
                  setSkills(
                    skills.map((s) =>
                      s.id === skill.id ? { ...s, proficiency: Number(e.target.value) } : s
                    )
                  )
                }
                className="w-full accent-[var(--accent)]"
              />
            </div>
          </div>
        ))}
      </div>
    </AdminCard>
  );
}

export function ProjectsEditor({ draft, setDraft, backendConnected, localEditingMode }) {
  const projects = draft.projects || [];
  const setProjects = (next) => setDraft((prev) => ({ ...prev, projects: next }));

  const addProject = () => {
    setProjects([
      {
        id: makeId('proj'),
        title: 'New Project',
        subtitle: 'Short tagline',
        description: 'Describe the problem, architecture, and impact.',
        technologies: ['Python', 'AI / ML'],
        achievement: '',
        githubUrl: '',
        demoUrl: '',
        imageUrl: '',
        featured: true,
        year: String(new Date().getFullYear()),
      },
      ...projects,
    ]);
  };

  const move = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= projects.length) return;
    const copy = [...projects];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setProjects(copy);
  };

  return (
    <AdminCard
      title="Featured Projects"
      subtitle="Add unlimited projects, upload screenshots, and manage links."
      actions={
        <button
          type="button"
          onClick={addProject}
          className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          <Plus className="h-3.5 w-3.5" />
          Add Project
        </button>
      }
    >
      <div className="space-y-6">
        {projects.map((proj, idx) => (
          <div
            key={proj.id}
            className="space-y-4 rounded-2xl border p-5"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold" style={{ color: 'var(--accent-secondary)' }}>
                Project #{idx + 1} — {proj.title}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => move(idx, -1)}
                  disabled={idx === 0}
                  className="rounded-lg border p-1.5 disabled:opacity-30"
                  style={{ borderColor: 'var(--border-subtle)' }}
                  title="Move up"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, 1)}
                  disabled={idx === projects.length - 1}
                  className="rounded-lg border p-1.5 disabled:opacity-30"
                  style={{ borderColor: 'var(--border-subtle)' }}
                  title="Move down"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setProjects(projects.filter((p) => p.id !== proj.id))}
                  className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-400 hover:bg-rose-500/20"
                  title="Delete project"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Field
                label="Title"
                value={proj.title}
                onChange={(v) =>
                  setProjects(projects.map((p) => (p.id === proj.id ? { ...p, title: v } : p)))
                }
              />
              <Field
                label="Subtitle"
                value={proj.subtitle}
                onChange={(v) =>
                  setProjects(projects.map((p) => (p.id === proj.id ? { ...p, subtitle: v } : p)))
                }
              />
              <Field
                label="Year"
                value={proj.year}
                onChange={(v) =>
                  setProjects(projects.map((p) => (p.id === proj.id ? { ...p, year: v } : p)))
                }
              />
            </div>

            <TextArea
              label="Description"
              rows={3}
              value={proj.description}
              onChange={(v) =>
                setProjects(projects.map((p) => (p.id === proj.id ? { ...p, description: v } : p)))
              }
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Technologies (comma-separated)"
                value={(proj.technologies || []).join(', ')}
                onChange={(v) =>
                  setProjects(
                    projects.map((p) =>
                      p.id === proj.id
                        ? {
                            ...p,
                            technologies: v
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          }
                        : p
                    )
                  )
                }
              />
              <Field
                label="Achievement Badge (optional)"
                value={proj.achievement}
                onChange={(v) =>
                  setProjects(projects.map((p) => (p.id === proj.id ? { ...p, achievement: v } : p)))
                }
              />
              <Field
                label="GitHub URL"
                value={proj.githubUrl}
                onChange={(v) =>
                  setProjects(projects.map((p) => (p.id === proj.id ? { ...p, githubUrl: v } : p)))
                }
              />
              <Field
                label="Live Demo URL"
                value={proj.demoUrl}
                onChange={(v) =>
                  setProjects(projects.map((p) => (p.id === proj.id ? { ...p, demoUrl: v } : p)))
                }
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <FileUploadControl
                label="Project Screenshot"
                accept="image/*"
                currentUrl={proj.imageUrl}
                backendConnected={backendConnected}
                localEditingMode={localEditingMode}
                onUploaded={(res) =>
                  setProjects(projects.map((p) => (p.id === proj.id ? { ...p, imageUrl: res.url } : p)))
                }
                onClear={() =>
                  setProjects(projects.map((p) => (p.id === proj.id ? { ...p, imageUrl: '' } : p)))
                }
              />
              {proj.imageUrl && (
                <img
                  src={proj.imageUrl}
                  alt={proj.title}
                  className="h-20 w-32 rounded-xl border object-cover"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />
              )}
            </div>
          </div>
        ))}
      </div>
    </AdminCard>
  );
}

export function AchievementsEditor({ draft, setDraft, backendConnected, localEditingMode }) {
  const list = draft.achievements || [];
  const setList = (next) => setDraft((prev) => ({ ...prev, achievements: next }));

  return (
    <AdminCard
      title="Achievements & Recognition Timeline"
      actions={
        <button
          type="button"
          onClick={() =>
            setList([
              {
                id: makeId('ach'),
                title: 'New Achievement',
                organization: 'Organization',
                date: String(new Date().getFullYear()),
                description: '',
                category: 'Hackathon Award',
                certificateUrl: '',
                certificateType: '',
              },
              ...list,
            ])
          }
          className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          <Plus className="h-3.5 w-3.5" />
          Add Achievement
        </button>
      }
    >
      <div className="space-y-5">
        {list.map((item) => (
          <div
            key={item.id}
            className="space-y-4 rounded-2xl border p-5"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs" style={{ color: 'var(--accent-secondary)' }}>
                {item.title}
              </span>
              <button
                type="button"
                onClick={() => setList(list.filter((a) => a.id !== item.id))}
                className="text-rose-400 hover:text-rose-300"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Title"
                value={item.title}
                onChange={(v) =>
                  setList(list.map((a) => (a.id === item.id ? { ...a, title: v } : a)))
                }
              />
              <Field
                label="Organization"
                value={item.organization}
                onChange={(v) =>
                  setList(list.map((a) => (a.id === item.id ? { ...a, organization: v } : a)))
                }
              />
              <Field
                label="Date"
                value={item.date}
                onChange={(v) =>
                  setList(list.map((a) => (a.id === item.id ? { ...a, date: v } : a)))
                }
              />
              <Field
                label="Category"
                value={item.category}
                onChange={(v) =>
                  setList(list.map((a) => (a.id === item.id ? { ...a, category: v } : a)))
                }
              />
            </div>
            <TextArea
              label="Description"
              rows={2}
              value={item.description}
              onChange={(v) =>
                setList(list.map((a) => (a.id === item.id ? { ...a, description: v } : a)))
              }
            />
            <FileUploadControl
              label="Certificate Image or PDF"
              accept="image/*,.pdf,application/pdf"
              currentUrl={item.certificateUrl}
              backendConnected={backendConnected}
              localEditingMode={localEditingMode}
              onUploaded={(res) =>
                setList(
                  list.map((a) =>
                    a.id === item.id
                      ? { ...a, certificateUrl: res.url, certificateType: res.mimeType }
                      : a
                  )
                )
              }
              onClear={() =>
                setList(
                  list.map((a) =>
                    a.id === item.id ? { ...a, certificateUrl: '', certificateType: '' } : a
                  )
                )
              }
            />
          </div>
        ))}
      </div>
    </AdminCard>
  );
}

export function CertificationsEditor({ draft, setDraft, backendConnected, localEditingMode }) {
  const list = draft.certifications || [];
  const setList = (next) => setDraft((prev) => ({ ...prev, certifications: next }));

  return (
    <AdminCard
      title="Certifications Gallery"
      subtitle="Upload PDF certificates, images, and verification URLs."
      actions={
        <button
          type="button"
          onClick={() =>
            setList([
              {
                id: makeId('cert'),
                title: 'New Certification',
                issuer: 'Issuing Organization',
                date: String(new Date().getFullYear()),
                credentialUrl: '',
                fileUrl: '',
                fileType: '',
                fileName: '',
              },
              ...list,
            ])
          }
          className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          <Plus className="h-3.5 w-3.5" />
          Add Certificate
        </button>
      }
    >
      <div className="space-y-5">
        {list.map((cert) => (
          <div
            key={cert.id}
            className="space-y-4 rounded-2xl border p-5"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs" style={{ color: 'var(--accent-secondary)' }}>
                {cert.title}
              </span>
              <button
                type="button"
                onClick={() => setList(list.filter((c) => c.id !== cert.id))}
                className="text-rose-400 hover:text-rose-300"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Certificate Title"
                value={cert.title}
                onChange={(v) =>
                  setList(list.map((c) => (c.id === cert.id ? { ...c, title: v } : c)))
                }
              />
              <Field
                label="Issuing Organization"
                value={cert.issuer}
                onChange={(v) =>
                  setList(list.map((c) => (c.id === cert.id ? { ...c, issuer: v } : c)))
                }
              />
              <Field
                label="Date"
                value={cert.date}
                onChange={(v) =>
                  setList(list.map((c) => (c.id === cert.id ? { ...c, date: v } : c)))
                }
              />
              <Field
                label="Credential Verification URL"
                value={cert.credentialUrl}
                onChange={(v) =>
                  setList(list.map((c) => (c.id === cert.id ? { ...c, credentialUrl: v } : c)))
                }
              />
            </div>
            <FileUploadControl
              label="Certificate File (PDF or Image)"
              accept="image/*,.pdf,application/pdf"
              currentUrl={cert.fileUrl}
              currentName={cert.fileName}
              backendConnected={backendConnected}
              localEditingMode={localEditingMode}
              onUploaded={(res) =>
                setList(
                  list.map((c) =>
                    c.id === cert.id
                      ? { ...c, fileUrl: res.url, fileType: res.mimeType, fileName: res.fileName }
                      : c
                  )
                )
              }
              onClear={() =>
                setList(
                  list.map((c) =>
                    c.id === cert.id ? { ...c, fileUrl: '', fileType: '', fileName: '' } : c
                  )
                )
              }
            />
          </div>
        ))}
      </div>
    </AdminCard>
  );
}

export function EducationEditor({ draft, setDraft }) {
  const list = draft.education || [];
  const setList = (next) => setDraft((prev) => ({ ...prev, education: next }));

  return (
    <AdminCard
      title="Education History"
      actions={
        <button
          type="button"
          onClick={() =>
            setList([
              ...list,
              {
                id: makeId('edu'),
                institution: '',
                degree: '',
                field: '',
                period: '',
                cgpa: '',
                location: '',
                details: '',
              },
            ])
          }
          className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          <Plus className="h-3.5 w-3.5" />
          Add Education
        </button>
      }
    >
      <div className="space-y-5">
        {list.map((edu) => (
          <div
            key={edu.id}
            className="space-y-4 rounded-2xl border p-5"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs" style={{ color: 'var(--accent-secondary)' }}>
                {edu.institution || 'Education Entry'}
              </span>
              <button
                type="button"
                onClick={() => setList(list.filter((e) => e.id !== edu.id))}
                className="text-rose-400 hover:text-rose-300"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Institution"
                value={edu.institution}
                onChange={(v) =>
                  setList(list.map((e) => (e.id === edu.id ? { ...e, institution: v } : e)))
                }
              />
              <Field
                label="Degree"
                value={edu.degree}
                onChange={(v) =>
                  setList(list.map((e) => (e.id === edu.id ? { ...e, degree: v } : e)))
                }
              />
              <Field
                label="Specialization / Field"
                value={edu.field}
                onChange={(v) =>
                  setList(list.map((e) => (e.id === edu.id ? { ...e, field: v } : e)))
                }
              />
              <Field
                label="Academic Year / Period"
                value={edu.period}
                onChange={(v) =>
                  setList(list.map((e) => (e.id === edu.id ? { ...e, period: v } : e)))
                }
              />
              <Field
                label="CGPA / Grade"
                value={edu.cgpa}
                onChange={(v) =>
                  setList(list.map((e) => (e.id === edu.id ? { ...e, cgpa: v } : e)))
                }
              />
              <Field
                label="Location"
                value={edu.location}
                onChange={(v) =>
                  setList(list.map((e) => (e.id === edu.id ? { ...e, location: v } : e)))
                }
              />
            </div>
            <TextArea
              label="Details / Coursework"
              rows={2}
              value={edu.details}
              onChange={(v) =>
                setList(list.map((e) => (e.id === edu.id ? { ...e, details: v } : e)))
              }
            />
          </div>
        ))}
      </div>
    </AdminCard>
  );
}

const EXPERIENCE_TYPES = [
  'Hackathon',
  'Innovation Competition',
  'Team Collaboration',
  'Technical Workshop',
  'Personal Development',
  'Leadership & Extracurricular',
];

export function ExperienceEditor({ draft, setDraft }) {
  const list = draft.experiences || [];
  const setList = (next) => setDraft((prev) => ({ ...prev, experiences: next }));

  return (
    <AdminCard
      title="Experience & Activities"
      actions={
        <button
          type="button"
          onClick={() =>
            setList([
              {
                id: makeId('exp'),
                title: 'New Activity',
                type: 'Hackathon',
                organization: '',
                date: String(new Date().getFullYear()),
                description: '',
              },
              ...list,
            ])
          }
          className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          <Plus className="h-3.5 w-3.5" />
          Add Entry
        </button>
      }
    >
      <div className="space-y-5">
        {list.map((exp) => (
          <div
            key={exp.id}
            className="space-y-4 rounded-2xl border p-5"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs" style={{ color: 'var(--accent-secondary)' }}>
                {exp.title}
              </span>
              <button
                type="button"
                onClick={() => setList(list.filter((x) => x.id !== exp.id))}
                className="text-rose-400 hover:text-rose-300"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Title"
                value={exp.title}
                onChange={(v) =>
                  setList(list.map((x) => (x.id === exp.id ? { ...x, title: v } : x)))
                }
              />
              <div>
                <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Category
                </label>
                <select
                  value={exp.type}
                  onChange={(e) =>
                    setList(list.map((x) => (x.id === exp.id ? { ...x, type: e.target.value } : x)))
                  }
                  className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none focus:border-[var(--accent)]"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {EXPERIENCE_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <Field
                label="Organization"
                value={exp.organization}
                onChange={(v) =>
                  setList(list.map((x) => (x.id === exp.id ? { ...x, organization: v } : x)))
                }
              />
              <Field
                label="Date / Period"
                value={exp.date}
                onChange={(v) =>
                  setList(list.map((x) => (x.id === exp.id ? { ...x, date: v } : x)))
                }
              />
            </div>
            <TextArea
              label="Description"
              rows={2}
              value={exp.description}
              onChange={(v) =>
                setList(list.map((x) => (x.id === exp.id ? { ...x, description: v } : x)))
              }
            />
          </div>
        ))}
      </div>
    </AdminCard>
  );
}

export function SocialEditor({ draft, setDraft }) {
  const social = draft.social || {};
  const updateSocial = (patch) =>
    setDraft((prev) => ({ ...prev, social: { ...prev.social, ...patch } }));

  return (
    <AdminCard title="Social Media & Contact Information" subtitle="Update public email and social links.">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Email Address"
          type="email"
          value={social.email}
          onChange={(v) => updateSocial({ email: v })}
        />
        <Field
          label="GitHub URL"
          value={social.github}
          onChange={(v) => updateSocial({ github: v })}
        />
        <Field
          label="LinkedIn URL"
          value={social.linkedin}
          onChange={(v) => updateSocial({ linkedin: v })}
        />
        <Field
          label="Personal Website (optional)"
          value={social.website}
          onChange={(v) => updateSocial({ website: v })}
        />
      </div>
    </AdminCard>
  );
}

export function MessagesInbox({ backendConnected }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    if (!backendConnected) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetchContactMessages();
      setMessages(res.messages || []);
    } catch (err) {
      setError(err.message || 'Failed to load messages.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [backendConnected]);

  const toggleRead = async (msg) => {
    await setMessageReadStatus(msg.id, !msg.isRead);
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, isRead: !m.isRead } : m))
    );
  };

  const remove = async (id) => {
    await deleteContactMessage(id);
    setMessages((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <AdminCard
      title="Contact Form Inbox"
      subtitle="Real visitor inquiries persisted in SQLite."
      actions={
        backendConnected && (
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        )
      }
    >
      {!backendConnected ? (
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Messages require the Express + SQLite backend to be running.
        </p>
      ) : loading ? (
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Loading messages...
        </p>
      ) : error ? (
        <p className="text-sm text-rose-400">{error}</p>
      ) : messages.length === 0 ? (
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          No contact messages received yet.
        </p>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className="rounded-xl border p-4"
              style={{
                borderColor: msg.isRead
                  ? 'var(--border-subtle)'
                  : 'color-mix(in srgb, var(--accent) 45%, transparent)',
                backgroundColor: 'var(--bg-elevated)',
              }}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                      {msg.subject}
                    </span>
                    {!msg.isRead && (
                      <span
                        className="rounded-full px-2 py-0.5 font-mono text-[10px]"
                        style={{
                          background: 'color-mix(in srgb, var(--accent) 18%, transparent)',
                          color: 'var(--accent-secondary)',
                        }}
                      >
                        New
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    From <strong>{msg.name}</strong> ({msg.email}) ·{' '}
                    {new Date(msg.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleRead(msg)}
                    className="rounded-lg border p-1.5 text-xs hover:bg-white/[0.05]"
                    style={{ borderColor: 'var(--border-subtle)' }}
                    title={msg.isRead ? 'Mark unread' : 'Mark read'}
                  >
                    {msg.isRead ? <Mail className="h-3.5 w-3.5" /> : <MailOpen className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(msg.id)}
                    className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-400 hover:bg-rose-500/20"
                    title="Delete message"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </AdminCard>
  );
}

export function ThemeAndSecurityEditor({
  draft,
  setDraft,
  backendConnected,
  localEditingMode,
  onResetDefault,
  onToast,
}) {
  const theme = draft.theme || {};
  const updateTheme = (patch) =>
    setDraft((prev) => ({ ...prev, theme: { ...prev.theme, ...patch } }));

  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passMsg, setPassMsg] = useState('');

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed?.profile || !Array.isArray(parsed?.projects)) {
          onToast('Invalid portfolio JSON backup file.', 'error');
          return;
        }
        setDraft(parsed);
        onToast('Backup loaded into editor. Click "Save Changes" to persist.', 'success');
      } catch {
        onToast('Failed to parse JSON file.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPassMsg('');
    try {
      const res = await changeAdminPassword(currPass, newPass);
      setCurrPass('');
      setNewPass('');
      setPassMsg(res.message || 'Password updated.');
    } catch (err) {
      setPassMsg(err.message || 'Failed to update password.');
    }
  };

  return (
    <div className="space-y-6">
      <AdminCard title="Theme & Accent Color" subtitle="Customize visual polarity and accent palette live.">
        <div className="space-y-6">
          <div>
            <p className="mb-2 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              Theme Mode
            </p>
            <div className="flex gap-3">
              {['dark', 'light'].map((mode) => {
                const active = theme.mode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => updateTheme({ mode })}
                    className="rounded-xl border px-4 py-2 text-xs font-semibold capitalize"
                    style={{
                      borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                      background: active ? 'color-mix(in srgb, var(--accent) 16%, transparent)' : 'var(--bg-elevated)',
                      color: active ? 'var(--accent-secondary)' : 'var(--text-secondary)',
                    }}
                  >
                    {mode} Mode
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              Accent Color Presets
            </p>
            <div className="flex flex-wrap gap-2.5">
              {THEME_PRESETS.map((preset) => {
                const active = !theme.useCustomAccent && theme.accentPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      updateTheme({ accentPreset: preset.id, useCustomAccent: false })
                    }
                    className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium"
                    style={{
                      borderColor: active ? preset.accent : 'var(--border-subtle)',
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full"
                      style={{ backgroundColor: preset.accent }}
                    />
                    {preset.name}
                    {active && <Check className="h-3.5 w-3.5" style={{ color: preset.accent }} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
              <input
                type="checkbox"
                checked={Boolean(theme.useCustomAccent)}
                onChange={(e) => updateTheme({ useCustomAccent: e.target.checked })}
                className="accent-[var(--accent)]"
              />
              Use Custom Accent Color
            </label>
            <input
              type="color"
              value={theme.customAccent || '#6366f1'}
              onChange={(e) =>
                updateTheme({ customAccent: e.target.value, useCustomAccent: true })
              }
              className="h-9 w-14 cursor-pointer rounded-lg border bg-transparent p-0.5"
              style={{ borderColor: 'var(--border-subtle)' }}
            />

            <label className="flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
              <input
                type="checkbox"
                checked={theme.enableAnimatedBg !== false}
                onChange={(e) => updateTheme({ enableAnimatedBg: e.target.checked })}
                className="accent-[var(--accent)]"
              />
              Animated Neural Constellation Background
            </label>
          </div>
        </div>
      </AdminCard>

      <AdminCard title="Data Backup & Restore" subtitle="Export portable JSON snapshots or reset to initial portfolio data.">
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-medium hover:bg-white/[0.04]"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON Backup
          </button>

          <label
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 text-xs font-medium hover:bg-white/[0.04]"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          >
            <Upload className="h-3.5 w-3.5" />
            Import JSON Backup
            <input type="file" accept=".json,application/json" onChange={handleImport} className="hidden" />
          </label>

          <button
            type="button"
            onClick={onResetDefault}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to Default Seed
          </button>
        </div>
      </AdminCard>

      {backendConnected && !localEditingMode && (
        <AdminCard title="Admin Security" subtitle="Update your admin dashboard password.">
          <form onSubmit={handlePasswordChange} className="grid max-w-lg gap-4">
            <Field
              label="Current Password"
              type="password"
              value={currPass}
              onChange={setCurrPass}
            />
            <Field
              label="New Password (min 8 characters)"
              type="password"
              value={newPass}
              onChange={setNewPass}
            />
            {passMsg && (
              <p className="text-xs" style={{ color: 'var(--accent-secondary)' }}>
                {passMsg}
              </p>
            )}
            <button
              type="submit"
              className="inline-flex w-fit items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <KeyRound className="h-3.5 w-3.5" />
              Update Password
            </button>
          </form>
        </AdminCard>
      )}
    </div>
  );
}
