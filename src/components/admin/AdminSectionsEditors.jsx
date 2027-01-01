import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  Eye,
  EyeOff,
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
  resolveAssetUrl,
  setMessageReadStatus,
} from '../../lib/api.js';
import { AdminCard, Field, FileUploadControl, ItemCrudToolbar, TextArea } from './AdminInputs.jsx';

const makeId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

export function ProfileEditor({ draft, setDraft }) {
  const profile = draft.profile;
  const updateProfile = (patch) =>
    setDraft((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));

  return (
    <div className="space-y-6">
      <AdminCard title="Personal Information" subtitle="Control your public display name, headline, animated roles, and introduction.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Display Name" value={profile.name} onChange={(v) => updateProfile({ name: v })} />
          <Field
            label="Professional Headline"
            value={profile.headline}
            onChange={(v) => updateProfile({ headline: v })}
          />
          <Field label="Location" value={profile.location} onChange={(v) => updateProfile({ location: v })} />
          <Field
            label="Header / Academic Badge"
            value={profile.availability}
            onChange={(v) => updateProfile({ availability: v })}
          />
        </div>

        <div className="mt-4">
          <TextArea
            label="Professional Introduction"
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

      <AdminCard title="Profile Photograph" subtitle="Upload or replace your portrait photograph stored in persistent storage.">
        <div className="space-y-3">
          <FileUploadControl
            label="Profile Photo (PNG, JPG, WEBP)"
            accept="image/*"
            currentUrl={profile.photoUrl}
            onUploaded={(res) => updateProfile({ photoUrl: res.url })}
            onClear={() => updateProfile({ photoUrl: '' })}
          />
          {profile.photoUrl && (
            <img
              src={resolveAssetUrl(profile.photoUrl)}
              alt="Profile preview"
              className="h-32 w-32 rounded-2xl border object-cover"
              style={{ borderColor: 'var(--border-subtle)' }}
            />
          )}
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
      <AdminCard title="About Me Editorial" subtitle="Customize your introduction and core highlight cards.">
        <div className="space-y-4">
          <Field label="Section Heading" value={about.heading} onChange={(v) => updateAbout({ heading: v })} />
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
                  { id: makeId('hl'), label: 'Focus', value: 'Value', detail: 'Short context' },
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
                  onClick={() => {
                    if (!window.confirm('Delete this highlight card?')) return;
                    updateAbout({
                      highlights: about.highlights.filter((h) => h.id !== item.id),
                    });
                  }}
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
                    highlights: about.highlights.map((h) => (h.id === item.id ? { ...h, label: v } : h)),
                  })
                }
              />
              <Field
                label="Value"
                value={item.value}
                onChange={(v) =>
                  updateAbout({
                    highlights: about.highlights.map((h) => (h.id === item.id ? { ...h, value: v } : h)),
                  })
                }
              />
              <Field
                label="Detail"
                value={item.detail}
                onChange={(v) =>
                  updateAbout({
                    highlights: about.highlights.map((h) => (h.id === item.id ? { ...h, detail: v } : h)),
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

const SKILL_CATEGORIES = ['Programming', 'Web Development', 'AI & ML', 'Tools'];

export function SkillsEditor({ draft, setDraft, crud, onToast }) {
  const skills = draft.skills || [];
  const [busyId, setBusyId] = useState(null);
  const setSkills = (next) => setDraft((prev) => ({ ...prev, skills: next }));

  const addSkill = async () => {
    const newItem = { id: makeId('sk'), name: 'New Skill', category: 'AI & ML', proficiency: 70 };
    try {
      const created = await crud.create('skills', 'skills', 'skill', newItem, false);
      setSkills([...skills, created]);
      onToast('Skill added to database.');
    } catch (err) {
      onToast(err.message || 'Failed to add skill.', 'error');
    }
  };

  const saveSkill = async (skill) => {
    setBusyId(skill.id);
    try {
      await crud.update('skills', 'skills', 'skill', skill.id, skill);
      onToast(`Saved skill "${skill.name}".`);
    } catch (err) {
      onToast(err.message || 'Failed to update skill.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const removeSkill = async (skill) => {
    if (!window.confirm(`Delete skill "${skill.name}"?`)) return;
    try {
      await crud.remove('skills', 'skills', skill.id);
      setSkills(skills.filter((s) => s.id !== skill.id));
      onToast('Skill deleted from database.');
    } catch (err) {
      onToast(err.message || 'Failed to delete skill.', 'error');
    }
  };

  return (
    <AdminCard
      title="Skills Management"
      subtitle="Organize skills across Programming, Web Development, AI & ML, and Tools with honest proficiency levels."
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
            <ItemCrudToolbar
              title={skill.name || 'Skill'}
              saving={busyId === skill.id}
              onSave={() => saveSkill(skill)}
              onDelete={() => removeSkill(skill)}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                label="Skill Name"
                value={skill.name}
                onChange={(v) => setSkills(skills.map((s) => (s.id === skill.id ? { ...s, name: v } : s)))}
              />
              <div>
                <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Category
                </label>
                <input
                  list="skill-categories"
                  value={skill.category}
                  onChange={(e) =>
                    setSkills(skills.map((s) => (s.id === skill.id ? { ...s, category: e.target.value } : s)))
                  }
                  className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none focus:border-[var(--accent)]"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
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
      <datalist id="skill-categories">
        {SKILL_CATEGORIES.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
    </AdminCard>
  );
}

export function ProjectsEditor({ draft, setDraft, crud, onReorderProjects, onToast }) {
  const projects = draft.projects || [];
  const [busyId, setBusyId] = useState(null);
  const setProjects = (next) => setDraft((prev) => ({ ...prev, projects: next }));

  const addProject = async () => {
    const newItem = {
      id: makeId('proj'),
      title: 'New Project',
      subtitle: 'Project tagline',
      category: 'AI & ML',
      description: 'Describe the problem, architecture, and impact.',
      technologies: ['Python', 'AI / ML'],
      achievement: '',
      githubUrl: '',
      demoUrl: '',
      imageUrl: '',
      published: true,
      featured: true,
      year: String(new Date().getFullYear()),
    };
    try {
      const created = await crud.create('projects', 'projects', 'project', newItem, true);
      setProjects([created, ...projects]);
      onToast('Project added to database.');
    } catch (err) {
      onToast(err.message || 'Failed to add project.', 'error');
    }
  };

  const saveProject = async (proj) => {
    setBusyId(proj.id);
    try {
      await crud.update('projects', 'projects', 'project', proj.id, proj);
      onToast(`Saved project "${proj.title}".`);
    } catch (err) {
      onToast(err.message || 'Failed to update project.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const togglePublish = async (proj) => {
    const next = { ...proj, published: proj.published === false };
    setProjects(projects.map((p) => (p.id === proj.id ? next : p)));
    try {
      await crud.update('projects', 'projects', 'project', proj.id, next);
      onToast(next.published ? `Published "${proj.title}".` : `Unpublished "${proj.title}".`);
    } catch (err) {
      onToast(err.message || 'Failed to toggle publish state.', 'error');
    }
  };

  const removeProject = async (proj) => {
    if (!window.confirm(`Delete project "${proj.title}" permanently?`)) return;
    try {
      await crud.remove('projects', 'projects', proj.id);
      setProjects(projects.filter((p) => p.id !== proj.id));
      onToast('Project deleted from database.');
    } catch (err) {
      onToast(err.message || 'Failed to delete project.', 'error');
    }
  };

  const move = async (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= projects.length) return;
    const copy = [...projects];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setProjects(copy);
    try {
      await onReorderProjects(copy);
      onToast('Project order updated in database.');
    } catch (err) {
      onToast(err.message || 'Failed to save project order.', 'error');
    }
  };

  return (
    <AdminCard
      title="Project Management"
      subtitle="Add, edit, delete, reorder, publish/unpublish projects, and upload project screenshots."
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
        {projects.map((proj, idx) => {
          const isPublished = proj.published !== false;
          return (
            <div
              key={proj.id}
              className="space-y-4 rounded-2xl border p-5"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
            >
              <ItemCrudToolbar
                title={`#${idx + 1} — ${proj.title}`}
                saving={busyId === proj.id}
                onSave={() => saveProject(proj)}
                onDelete={() => removeProject(proj)}
                extraActions={
                  <>
                    <button
                      type="button"
                      onClick={() => togglePublish(proj)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                        isPublished
                          ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                          : 'border-amber-500/35 bg-amber-500/10 text-amber-300'
                      }`}
                      title={isPublished ? 'Published on public portfolio (click to unpublish)' : 'Draft (click to publish)'}
                    >
                      {isPublished ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      {isPublished ? 'Published' : 'Draft'}
                    </button>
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
                  </>
                }
              />

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Field
                  label="Title"
                  value={proj.title}
                  onChange={(v) => setProjects(projects.map((p) => (p.id === proj.id ? { ...p, title: v } : p)))}
                />
                <Field
                  label="Subtitle"
                  value={proj.subtitle}
                  onChange={(v) =>
                    setProjects(projects.map((p) => (p.id === proj.id ? { ...p, subtitle: v } : p)))
                  }
                />
                <Field
                  label="Category"
                  value={proj.category}
                  placeholder="AI & ML"
                  onChange={(v) =>
                    setProjects(projects.map((p) => (p.id === proj.id ? { ...p, category: v } : p)))
                  }
                />
                <Field
                  label="Year"
                  value={proj.year}
                  onChange={(v) => setProjects(projects.map((p) => (p.id === proj.id ? { ...p, year: v } : p)))}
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
                  label="Technology Stack (comma-separated)"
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
                  label="Achievement (optional)"
                  value={proj.achievement}
                  onChange={(v) =>
                    setProjects(projects.map((p) => (p.id === proj.id ? { ...p, achievement: v } : p)))
                  }
                />
                <Field
                  label="GitHub Repository URL"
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
                  label="Project Image"
                  accept="image/*"
                  currentUrl={proj.imageUrl}
                  onUploaded={(res) =>
                    setProjects(projects.map((p) => (p.id === proj.id ? { ...p, imageUrl: res.url } : p)))
                  }
                  onClear={() =>
                    setProjects(projects.map((p) => (p.id === proj.id ? { ...p, imageUrl: '' } : p)))
                  }
                />
                {proj.imageUrl && (
                  <img
                    src={resolveAssetUrl(proj.imageUrl)}
                    alt={proj.title}
                    className="h-20 w-32 rounded-xl border object-cover"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </AdminCard>
  );
}

export function AchievementsEditor({ draft, setDraft, crud, onToast }) {
  const list = draft.achievements || [];
  const [busyId, setBusyId] = useState(null);
  const setList = (next) => setDraft((prev) => ({ ...prev, achievements: next }));

  const addItem = async () => {
    const newItem = {
      id: makeId('ach'),
      title: 'New Achievement',
      organization: 'Organization',
      date: String(new Date().getFullYear()),
      description: '',
      category: 'Hackathon Award',
      certificateUrl: '',
      certificateType: '',
    };
    try {
      const created = await crud.create('achievements', 'achievements', 'achievement', newItem, true);
      setList([created, ...list]);
      onToast('Achievement added to database.');
    } catch (err) {
      onToast(err.message || 'Failed to add achievement.', 'error');
    }
  };

  const saveItem = async (item) => {
    setBusyId(item.id);
    try {
      await crud.update('achievements', 'achievements', 'achievement', item.id, item);
      onToast(`Saved achievement "${item.title}".`);
    } catch (err) {
      onToast(err.message || 'Failed to update achievement.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const removeItem = async (item) => {
    if (!window.confirm(`Delete achievement "${item.title}"?`)) return;
    try {
      await crud.remove('achievements', 'achievements', item.id);
      setList(list.filter((a) => a.id !== item.id));
      onToast('Achievement deleted from database.');
    } catch (err) {
      onToast(err.message || 'Failed to delete achievement.', 'error');
    }
  };

  return (
    <AdminCard
      title="Achievement Management"
      actions={
        <button
          type="button"
          onClick={addItem}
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
            <ItemCrudToolbar
              title={item.title}
              saving={busyId === item.id}
              onSave={() => saveItem(item)}
              onDelete={() => removeItem(item)}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Title"
                value={item.title}
                onChange={(v) => setList(list.map((a) => (a.id === item.id ? { ...a, title: v } : a)))}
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
                onChange={(v) => setList(list.map((a) => (a.id === item.id ? { ...a, date: v } : a)))}
              />
              <Field
                label="Category"
                value={item.category}
                onChange={(v) => setList(list.map((a) => (a.id === item.id ? { ...a, category: v } : a)))}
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
              label="Certificate or Image Upload (PNG, JPG, WEBP, PDF)"
              accept="image/*,.pdf,application/pdf"
              currentUrl={item.certificateUrl}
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

export function CertificationsEditor({ draft, setDraft, crud, onToast }) {
  const list = draft.certifications || [];
  const [busyId, setBusyId] = useState(null);
  const setList = (next) => setDraft((prev) => ({ ...prev, certifications: next }));

  const addCert = async () => {
    const newItem = {
      id: makeId('cert'),
      title: 'New Certification',
      issuer: 'Issuing Organization',
      date: String(new Date().getFullYear()),
      credentialUrl: '',
      fileUrl: '',
      fileType: '',
      fileName: '',
    };
    try {
      const created = await crud.create('certifications', 'certifications', 'certification', newItem, true);
      setList([created, ...list]);
      onToast('Certification added to database.');
    } catch (err) {
      onToast(err.message || 'Failed to add certification.', 'error');
    }
  };

  const saveCert = async (cert) => {
    setBusyId(cert.id);
    try {
      await crud.update('certifications', 'certifications', 'certification', cert.id, cert);
      onToast(`Saved certification "${cert.title}".`);
    } catch (err) {
      onToast(err.message || 'Failed to update certification.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const removeCert = async (cert) => {
    if (!window.confirm(`Delete certification "${cert.title}"?`)) return;
    try {
      await crud.remove('certifications', 'certifications', cert.id);
      setList(list.filter((c) => c.id !== cert.id));
      onToast('Certification deleted from database.');
    } catch (err) {
      onToast(err.message || 'Failed to delete certification.', 'error');
    }
  };

  return (
    <AdminCard
      title="Certification Management"
      subtitle="Upload PDF certificates or images, manage issuing organizations, dates, and verification links."
      actions={
        <button
          type="button"
          onClick={addCert}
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
            <ItemCrudToolbar
              title={cert.title}
              saving={busyId === cert.id}
              onSave={() => saveCert(cert)}
              onDelete={() => removeCert(cert)}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Certificate Title"
                value={cert.title}
                onChange={(v) => setList(list.map((c) => (c.id === cert.id ? { ...c, title: v } : c)))}
              />
              <Field
                label="Issuing Organization"
                value={cert.issuer}
                onChange={(v) => setList(list.map((c) => (c.id === cert.id ? { ...c, issuer: v } : c)))}
              />
              <Field
                label="Issue Date"
                value={cert.date}
                onChange={(v) => setList(list.map((c) => (c.id === cert.id ? { ...c, date: v } : c)))}
              />
              <Field
                label="Credential Verification Link"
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

export function EducationEditor({ draft, setDraft, crud, onToast }) {
  const list = draft.education || [];
  const [busyId, setBusyId] = useState(null);
  const setList = (next) => setDraft((prev) => ({ ...prev, education: next }));

  const addEdu = async () => {
    const newItem = {
      id: makeId('edu'),
      institution: 'Kuppam Engineering College',
      degree: 'Bachelor of Technology',
      field: 'Computer Science and Engineering – Artificial Intelligence and Machine Learning',
      period: '',
      cgpa: '',
      location: '',
      details: '',
    };
    try {
      const created = await crud.create('education', 'education', 'education', newItem, false);
      setList([...list, created]);
      onToast('Education entry added to database.');
    } catch (err) {
      onToast(err.message || 'Failed to add education entry.', 'error');
    }
  };

  const saveEdu = async (edu) => {
    setBusyId(edu.id);
    try {
      await crud.update('education', 'education', 'education', edu.id, edu);
      onToast(`Saved "${edu.institution}".`);
    } catch (err) {
      onToast(err.message || 'Failed to update education entry.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const removeEdu = async (edu) => {
    if (!window.confirm(`Delete education record "${edu.institution}"?`)) return;
    try {
      await crud.remove('education', 'education', edu.id);
      setList(list.filter((e) => e.id !== edu.id));
      onToast('Education entry deleted from database.');
    } catch (err) {
      onToast(err.message || 'Failed to delete education entry.', 'error');
    }
  };

  return (
    <AdminCard
      title="Education Management"
      actions={
        <button
          type="button"
          onClick={addEdu}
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
            <ItemCrudToolbar
              title={edu.institution || 'Education Entry'}
              saving={busyId === edu.id}
              onSave={() => saveEdu(edu)}
              onDelete={() => removeEdu(edu)}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="College Name"
                value={edu.institution}
                onChange={(v) => setList(list.map((e) => (e.id === edu.id ? { ...e, institution: v } : e)))}
              />
              <Field
                label="Degree"
                value={edu.degree}
                onChange={(v) => setList(list.map((e) => (e.id === edu.id ? { ...e, degree: v } : e)))}
              />
              <Field
                label="Department / Specialization"
                value={edu.field}
                onChange={(v) => setList(list.map((e) => (e.id === edu.id ? { ...e, field: v } : e)))}
              />
              <Field
                label="Academic Period"
                value={edu.period}
                onChange={(v) => setList(list.map((e) => (e.id === edu.id ? { ...e, period: v } : e)))}
              />
              <Field
                label="CGPA"
                value={edu.cgpa}
                onChange={(v) => setList(list.map((e) => (e.id === edu.id ? { ...e, cgpa: v } : e)))}
              />
              <Field
                label="Location"
                value={edu.location}
                onChange={(v) => setList(list.map((e) => (e.id === edu.id ? { ...e, location: v } : e)))}
              />
            </div>
            <TextArea
              label="Description"
              rows={2}
              value={edu.details}
              onChange={(v) => setList(list.map((e) => (e.id === edu.id ? { ...e, details: v } : e)))}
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
    <AdminCard title="Social Media Links" subtitle="Update public email, GitHub, LinkedIn, and web links.">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email Address" type="email" value={social.email} onChange={(v) => updateSocial({ email: v })} />
        <Field label="GitHub URL" value={social.github} onChange={(v) => updateSocial({ github: v })} />
        <Field label="LinkedIn URL" value={social.linkedin} onChange={(v) => updateSocial({ linkedin: v })} />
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
    setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, isRead: !m.isRead } : m)));
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this contact message permanently?')) return;
    await deleteContactMessage(id);
    setMessages((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <AdminCard
      title="Contact Message Management"
      subtitle="Visitor inquiries persisted in the hosted database."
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
          Contact messages require an active backend database connection.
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
                  : 'color-mix(in srgb, var(--accent-secondary) 45%, transparent)',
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
                    From <strong>{msg.name}</strong> ({msg.email}) · {new Date(msg.createdAt).toLocaleString()}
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

export function WebsiteSettingsEditor({
  draft,
  setDraft,
  backendConnected,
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
    a.download = `s-ibrahim-khaleel-portfolio-${new Date().toISOString().slice(0, 10)}.json`;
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
        onToast('Backup loaded into editor. Click "Save Changes" to persist to the database.', 'success');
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
      <AdminCard title="Website Settings & Midnight Luxury Theme" subtitle="Customize theme polarity, accent color, and animated background.">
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
                    onClick={() => updateTheme({ accentPreset: preset.id, useCustomAccent: false })}
                    className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium"
                    style={{
                      borderColor: active ? preset.accent : 'var(--border-subtle)',
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: preset.accent }} />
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
              value={theme.customAccent || '#2563EB'}
              onChange={(e) => updateTheme({ customAccent: e.target.value, useCustomAccent: true })}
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

      {backendConnected && (
        <AdminCard title="Admin Security" subtitle="Update your admin dashboard password.">
          <form onSubmit={handlePasswordChange} className="grid max-w-lg gap-4">
            <Field label="Current Password" type="password" value={currPass} onChange={setCurrPass} />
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
