import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  Eye,
  EyeOff,
  FileText,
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
  deleteAssetRemote,
  deleteContactMessage,
  fetchContactMessages,
  resolveAssetUrl,
  setMessageReadStatus,
  uploadAssetRemote,
} from '../../lib/api.js';
import { AdminCard, Field, FileUploadControl, ItemCrudToolbar, TextArea } from './AdminInputs.jsx';

const makeId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

export function ProfileEditor({ draft, setDraft }) {
  const profile = draft.profile;
  const updateProfile = (patch) =>
    setDraft((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));

  return (
    <div className="space-y-6">
      <AdminCard title="Personal Information & Hero" subtitle="Control your public display name, hero headline, identity, and introduction.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Display Name" value={profile.name} onChange={(v) => updateProfile({ name: v })} />
          <Field
            label="Professional Identity"
            value={profile.headline}
            onChange={(v) => updateProfile({ headline: v })}
          />
          <Field
            label="Location"
            value={profile.location}
            onChange={(v) => updateProfile({ location: v })}
          />
          <Field
            label="Academic / Availability Badge"
            value={profile.availability}
            onChange={(v) => updateProfile({ availability: v })}
          />
        </div>

        <div className="mt-4">
          <Field
            label="Main Hero Headline"
            value={profile.heroTitle}
            onChange={(v) => updateProfile({ heroTitle: v })}
            placeholder="Building ideas into intelligent experiences."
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
            label="Cycling Focus Labels (comma-separated)"
            value={(profile.cyclingRoles || []).join(', ')}
            onChange={(v) =>
              updateProfile({
                cyclingRoles: v
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
          />
        </div>
      </AdminCard>

      <AdminCard title="Profile Photograph" subtitle="Upload or replace your portrait photograph stored in persistent storage.">
        <div className="space-y-3">
          <FileUploadControl
            label="Profile Photo (JPG, PNG, WEBP)"
            accept="image/jpeg,image/png,image/webp"
            currentUrl={profile.photoUrl}
            onUploaded={(res) => updateProfile({ photoUrl: res.url })}
            onClear={() => updateProfile({ photoUrl: '' })}
          />
          {profile.photoUrl && (
            <img
              src={resolveAssetUrl(profile.photoUrl)}
              alt="Profile preview"
              className="h-32 w-32 border border-[#17191C] object-cover"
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
      <AdminCard title="About Me Editorial" subtitle="Customize your introduction, learning journey, and career aspirations.">
        <div className="space-y-4">
          <Field label="Pull-Quote Heading" value={about.heading} onChange={(v) => updateAbout({ heading: v })} />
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
        title="About Margin Highlights"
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
            className="inline-flex items-center gap-1.5 border border-[#17191C] px-3 py-1.5 text-xs font-semibold text-white"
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
              className="space-y-3 border p-4"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold" style={{ color: 'var(--accent)' }}>
                  Highlight #0{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (!window.confirm('Delete this highlight?')) return;
                    updateAbout({
                      highlights: about.highlights.filter((h) => h.id !== item.id),
                    });
                  }}
                  className="text-rose-700 hover:text-rose-900"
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

const SKILL_CATEGORIES = ['Programming', 'Web Development', 'AI & Machine Learning', 'Tools'];

export function SkillsEditor({ draft, setDraft, crud, onReorderSkills, onToast }) {
  const skills = draft.skills || [];
  const [busyId, setBusyId] = useState(null);
  const setSkills = (next) => setDraft((prev) => ({ ...prev, skills: next }));

  const addSkill = async () => {
    const newItem = {
      id: makeId('sk'),
      name: 'New Skill',
      category: 'AI & Machine Learning',
      proficiency: 75,
      proficiencyLabel: 'Applied',
      description: '',
    };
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

  const move = async (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= skills.length) return;
    const copy = [...skills];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setSkills(copy);
    try {
      await onReorderSkills(copy);
      onToast('Skill order updated in database.');
    } catch (err) {
      onToast(err.message || 'Failed to reorder skills.', 'error');
    }
  };

  return (
    <AdminCard
      title="Skills Management"
      subtitle="Add, edit, delete, reorder, categorize, and describe your technical skills."
      actions={
        <button
          type="button"
          onClick={addSkill}
          className="inline-flex items-center gap-1.5 border border-[#17191C] px-3.5 py-2 text-xs font-semibold text-white"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          <Plus className="h-3.5 w-3.5" />
          Add Skill
        </button>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {skills.map((skill, idx) => (
          <div
            key={skill.id}
            className="space-y-3 border p-4"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
          >
            <ItemCrudToolbar
              title={`#${idx + 1} · ${skill.name || 'Skill'}`}
              saving={busyId === skill.id}
              onSave={() => saveSkill(skill)}
              onDelete={() => removeSkill(skill)}
              extraActions={
                <>
                  <button
                    type="button"
                    onClick={() => move(idx, -1)}
                    disabled={idx === 0}
                    className="border p-1 disabled:opacity-30"
                    style={{ borderColor: 'var(--border-subtle)' }}
                    title="Move up"
                  >
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(idx, 1)}
                    disabled={idx === skills.length - 1}
                    className="border p-1 disabled:opacity-30"
                    style={{ borderColor: 'var(--border-subtle)' }}
                    title="Move down"
                  >
                    <ArrowDown className="h-3 w-3" />
                  </button>
                </>
              }
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                label="Skill Name"
                value={skill.name}
                onChange={(v) => setSkills(skills.map((s) => (s.id === skill.id ? { ...s, name: v } : s)))}
              />
              <div>
                <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Category
                </label>
                <input
                  list="skill-categories"
                  value={skill.category}
                  onChange={(e) =>
                    setSkills(skills.map((s) => (s.id === skill.id ? { ...s, category: e.target.value } : s)))
                  }
                  className="w-full border-[1.5px] px-3.5 py-2 text-sm outline-none focus:border-[var(--accent)]"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
            </div>
            <Field
              label="Proficiency Description (e.g. Core language, Model exploration)"
              value={skill.proficiencyLabel}
              onChange={(v) =>
                setSkills(skills.map((s) => (s.id === skill.id ? { ...s, proficiencyLabel: v } : s)))
              }
            />
            <TextArea
              label="Skill Description (optional)"
              rows={2}
              value={skill.description}
              onChange={(v) =>
                setSkills(skills.map((s) => (s.id === skill.id ? { ...s, description: v } : s)))
              }
            />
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
          className="inline-flex items-center gap-1.5 border border-[#17191C] px-3.5 py-2 text-xs font-semibold text-white"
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
              className="space-y-4 border p-5"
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
                      className={`inline-flex items-center gap-1 border px-2.5 py-1 text-[11px] font-semibold ${
                        isPublished
                          ? 'border-emerald-700 bg-[#DCEFE4] text-emerald-900'
                          : 'border-amber-700 bg-amber-100 text-amber-900'
                      }`}
                    >
                      {isPublished ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      {isPublished ? 'Published' : 'Draft'}
                    </button>
                    <button
                      type="button"
                      onClick={() => move(idx, -1)}
                      disabled={idx === 0}
                      className="border p-1.5 disabled:opacity-30"
                      style={{ borderColor: 'var(--border-subtle)' }}
                      title="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(idx, 1)}
                      disabled={idx === projects.length - 1}
                      className="border p-1.5 disabled:opacity-30"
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
                  label="Achievement (optional)"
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
                  label="Project Image (JPG, PNG, WEBP)"
                  accept="image/jpeg,image/png,image/webp"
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
                    className="h-20 w-32 border border-[#17191C] object-cover"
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
      organization: 'Event / Organization',
      date: String(new Date().getFullYear()),
      description: '',
      category: 'Hackathon Award',
      imageUrl: '',
      certificateUrl: '',
      certificateType: '',
      supportingLink: '',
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
          className="inline-flex items-center gap-1.5 border border-[#17191C] px-3.5 py-2 text-xs font-semibold text-white"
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
            className="space-y-4 border p-5"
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
                label="Achievement Title"
                value={item.title}
                onChange={(v) => setList(list.map((a) => (a.id === item.id ? { ...a, title: v } : a)))}
              />
              <Field
                label="Event / Organization"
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
            <Field
              label="Supporting Link (optional)"
              value={item.supportingLink}
              onChange={(v) => setList(list.map((a) => (a.id === item.id ? { ...a, supportingLink: v } : a)))}
            />
            <TextArea
              label="Description"
              rows={2}
              value={item.description}
              onChange={(v) =>
                setList(list.map((a) => (a.id === item.id ? { ...a, description: v } : a)))
              }
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <FileUploadControl
                label="Achievement Photo (optional)"
                accept="image/jpeg,image/png,image/webp"
                currentUrl={item.imageUrl}
                onUploaded={(res) =>
                  setList(list.map((a) => (a.id === item.id ? { ...a, imageUrl: res.url } : a)))
                }
                onClear={() =>
                  setList(list.map((a) => (a.id === item.id ? { ...a, imageUrl: '' } : a)))
                }
              />
              <FileUploadControl
                label="Certificate (JPG, PNG, WEBP, PDF)"
                accept="image/jpeg,image/png,image/webp,application/pdf"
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
          </div>
        ))}
      </div>
    </AdminCard>
  );
}

const EMPTY_CERT_DRAFT = {
  title: '',
  issuer: '',
  date: String(new Date().getFullYear()),
  description: '',
  credentialId: '',
  credentialUrl: '',
  published: true,
  fileUrl: '',
  fileType: '',
  fileName: '',
};

export function CertificationsEditor({ draft, setDraft, crud, onReorderCertifications, onToast }) {
  const list = draft.certifications || [];
  const [busyId, setBusyId] = useState(null);
  const [showComposer, setShowComposer] = useState(false);
  const [composer, setComposer] = useState(EMPTY_CERT_DRAFT);
  const [previewLocalUrl, setPreviewLocalUrl] = useState('');
  const [stagedFile, setStagedFile] = useState(null);
  const [uploadingNew, setUploadingNew] = useState(false);

  const setList = (next) => setDraft((prev) => ({ ...prev, certifications: next }));

  const handleComposerFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewLocalUrl) URL.revokeObjectURL(previewLocalUrl);
    const localUrl = URL.createObjectURL(file);
    setStagedFile(file);
    setPreviewLocalUrl(localUrl);
    setComposer((prev) => ({
      ...prev,
      fileName: file.name,
      fileType: file.type,
      title: prev.title || file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
    }));
    e.target.value = '';
  };

  const resetComposer = () => {
    if (previewLocalUrl) URL.revokeObjectURL(previewLocalUrl);
    setPreviewLocalUrl('');
    setStagedFile(null);
    setComposer(EMPTY_CERT_DRAFT);
    setShowComposer(false);
  };

  const handleCreateCertificate = async (e) => {
    e.preventDefault();
    if (composer.title.trim().length < 2) {
      onToast('Certificate title is required.', 'error');
      return;
    }

    setUploadingNew(true);
    try {
      let uploadedMeta = {
        url: composer.fileUrl,
        mimeType: composer.fileType,
        fileName: composer.fileName,
      };
      if (stagedFile) {
        uploadedMeta = await uploadAssetRemote(stagedFile);
      }

      const payload = {
        id: makeId('cert'),
        title: composer.title.trim(),
        issuer: composer.issuer.trim(),
        date: composer.date.trim(),
        description: composer.description.trim(),
        credentialId: composer.credentialId.trim(),
        credentialUrl: composer.credentialUrl.trim(),
        published: composer.published,
        fileUrl: uploadedMeta.url || '',
        fileType: uploadedMeta.mimeType || '',
        fileName: uploadedMeta.fileName || '',
      };

      const created = await crud.create('certifications', 'certifications', 'certification', payload, true);
      setList([created, ...list]);
      onToast(`Uploaded & saved certificate "${created.title}".`);
      resetComposer();
    } catch (err) {
      onToast(err.message || 'Failed to upload certificate.', 'error');
    } finally {
      setUploadingNew(false);
    }
  };

  const saveCert = async (cert) => {
    setBusyId(cert.id);
    try {
      await crud.update('certifications', 'certifications', 'certification', cert.id, cert);
      onToast(`Saved certificate "${cert.title}".`);
    } catch (err) {
      onToast(err.message || 'Failed to update certificate.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const togglePublish = async (cert) => {
    const next = { ...cert, published: cert.published === false };
    setList(list.map((c) => (c.id === cert.id ? next : c)));
    try {
      await crud.update('certifications', 'certifications', 'certification', cert.id, next);
      onToast(next.published ? `Published "${cert.title}".` : `Unpublished "${cert.title}".`);
    } catch (err) {
      onToast(err.message || 'Failed to toggle certificate visibility.', 'error');
    }
  };

  const removeCert = async (cert) => {
    if (!window.confirm(`Delete certificate "${cert.title}" permanently?`)) return;
    try {
      if (cert.fileUrl) {
        await deleteAssetRemote(cert.fileUrl).catch(() => {});
      }
      await crud.remove('certifications', 'certifications', cert.id);
      setList(list.filter((c) => c.id !== cert.id));
      onToast('Certificate and stored file deleted.');
    } catch (err) {
      onToast(err.message || 'Failed to delete certificate.', 'error');
    }
  };

  const move = async (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    const copy = [...list];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setList(copy);
    try {
      await onReorderCertifications(copy);
      onToast('Certificate order updated in database.');
    } catch (err) {
      onToast(err.message || 'Failed to reorder certificates.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <AdminCard
        title="Certificate Management"
        subtitle="Upload actual certificate photos (JPG, JPEG, PNG, WEBP) or PDF documents from your computer or mobile gallery, preview before saving, reorder, and publish."
        actions={
          <button
            type="button"
            onClick={() => setShowComposer((v) => !v)}
            className="btn-studio-offset inline-flex items-center gap-1.5 border-[1.5px] border-[#17191C] px-4 py-2 text-xs font-bold text-white"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <Upload className="h-3.5 w-3.5" />
            {showComposer ? 'Close Upload Form' : 'Upload Certificate'}
          </button>
        }
      >
        {/* Upload & Preview Before Saving Composer */}
        {showComposer && (
          <form
            onSubmit={handleCreateCertificate}
            className="mb-8 space-y-5 border-[1.5px] border-[#17191C] p-5"
            style={{ backgroundColor: 'var(--accent-pale-blue)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#17191C]/20 pb-3">
              <h4 className="font-display text-base font-bold text-[#17191C]">
                New Certificate Upload &amp; Live Preview
              </h4>
              <label className="inline-flex cursor-pointer items-center gap-2 border-[1.5px] border-[#17191C] bg-[#D8EF9B] px-3.5 py-2 text-xs font-bold text-[#17191C] hover:bg-[#17191C] hover:text-white">
                <Upload className="h-3.5 w-3.5" />
                Choose Photo or PDF
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={handleComposerFileSelect}
                  className="hidden"
                />
              </label>
            </div>

            {previewLocalUrl && (
              <div className="border border-[#17191C] bg-white p-4">
                <p className="mb-2 font-mono text-[11px] font-semibold text-[#687080]">
                  Preview before saving — {composer.fileName}
                </p>
                {composer.fileType === 'application/pdf' ? (
                  <iframe
                    src={previewLocalUrl}
                    title="Certificate PDF Preview"
                    className="h-64 w-full border border-[#17191C]/20"
                  />
                ) : (
                  <img
                    src={previewLocalUrl}
                    alt="Certificate preview"
                    className="mx-auto max-h-64 object-contain"
                  />
                )}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Certificate Title *"
                value={composer.title}
                onChange={(v) => setComposer({ ...composer, title: v })}
                placeholder="e.g. Python Programming Certificate"
              />
              <Field
                label="Issuing Organisation"
                value={composer.issuer}
                onChange={(v) => setComposer({ ...composer, issuer: v })}
                placeholder="e.g. Spoken Tutorial, IIT Bombay"
              />
              <Field
                label="Issue Date"
                value={composer.date}
                onChange={(v) => setComposer({ ...composer, date: v })}
                placeholder="e.g. 2025 or March 2025"
              />
              <Field
                label="Credential ID (optional)"
                value={composer.credentialId}
                onChange={(v) => setComposer({ ...composer, credentialId: v })}
              />
              <Field
                label="Verification URL (optional)"
                value={composer.credentialUrl}
                onChange={(v) => setComposer({ ...composer, credentialUrl: v })}
                placeholder="https://..."
              />
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 text-xs font-bold text-[#17191C]">
                  <input
                    type="checkbox"
                    checked={composer.published}
                    onChange={(e) => setComposer({ ...composer, published: e.target.checked })}
                    className="h-4 w-4 accent-[#2457D6]"
                  />
                  Publish immediately to public Certificates gallery
                </label>
              </div>
            </div>

            <TextArea
              label="Description (optional)"
              rows={2}
              value={composer.description}
              onChange={(v) => setComposer({ ...composer, description: v })}
            />

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={uploadingNew}
                className="btn-studio-offset border-[1.5px] border-[#17191C] px-5 py-2.5 text-xs font-bold text-white disabled:opacity-50"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                {uploadingNew ? 'Uploading & Saving...' : 'Save Certificate'}
              </button>
              <button
                type="button"
                onClick={resetComposer}
                className="border border-[#17191C] bg-white px-4 py-2.5 text-xs font-semibold text-[#17191C]"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Existing Certificates List */}
        <div className="space-y-5">
          {list.map((cert, idx) => {
            const isPublished = cert.published !== false;
            const fileSrc = resolveAssetUrl(cert.fileUrl);
            const isPdf =
              cert.fileType === 'application/pdf' ||
              (cert.fileUrl || '').toLowerCase().endsWith('.pdf');

            return (
              <div
                key={cert.id}
                className="space-y-4 border p-5"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
              >
                <ItemCrudToolbar
                  title={`#0${idx + 1} — ${cert.title}`}
                  saving={busyId === cert.id}
                  onSave={() => saveCert(cert)}
                  onDelete={() => removeCert(cert)}
                  extraActions={
                    <>
                      <button
                        type="button"
                        onClick={() => togglePublish(cert)}
                        className={`inline-flex items-center gap-1 border px-2.5 py-1 text-[11px] font-semibold ${
                          isPublished
                            ? 'border-emerald-700 bg-[#DCEFE4] text-emerald-900'
                            : 'border-amber-700 bg-amber-100 text-amber-900'
                        }`}
                      >
                        {isPublished ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                        {isPublished ? 'Published' : 'Unpublished'}
                      </button>
                      <button
                        type="button"
                        onClick={() => move(idx, -1)}
                        disabled={idx === 0}
                        className="border p-1.5 disabled:opacity-30"
                        style={{ borderColor: 'var(--border-subtle)' }}
                        title="Move up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => move(idx, 1)}
                        disabled={idx === list.length - 1}
                        className="border p-1.5 disabled:opacity-30"
                        style={{ borderColor: 'var(--border-subtle)' }}
                        title="Move down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </>
                  }
                />

                <div className="grid gap-5 lg:grid-cols-12">
                  {/* Live File Thumbnail / PDF Card */}
                  <div className="lg:col-span-4">
                    {cert.fileUrl ? (
                      isPdf ? (
                        <a
                          href={fileSrc}
                          target="_blank"
                          rel="noreferrer"
                          className="flex h-44 flex-col items-center justify-center gap-2 border border-[#17191C] bg-white p-4 text-center hover:bg-[#E8EEFF]"
                        >
                          <FileText className="h-8 w-8 text-[#2457D6]" />
                          <p className="max-w-full truncate font-mono text-xs font-semibold text-[#17191C]">
                            {cert.fileName || 'Certificate.pdf'}
                          </p>
                          <span className="text-[11px] font-semibold text-[#2457D6] underline">
                            Open PDF ↗
                          </span>
                        </a>
                      ) : (
                        <a
                          href={fileSrc}
                          target="_blank"
                          rel="noreferrer"
                          className="flex h-44 items-center justify-center border border-[#17191C] bg-white p-2"
                        >
                          <img
                            src={fileSrc}
                            alt={cert.title}
                            className="max-h-full max-w-full object-contain"
                          />
                        </a>
                      )
                    ) : (
                      <div className="flex h-44 items-center justify-center border border-dashed border-[#17191C]/30 bg-white/60 p-4 text-center text-xs text-[#687080]">
                        No certificate file uploaded yet
                      </div>
                    )}
                  </div>

                  {/* Metadata Inputs */}
                  <div className="space-y-4 lg:col-span-8">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field
                        label="Certificate Title"
                        value={cert.title}
                        onChange={(v) => setList(list.map((c) => (c.id === cert.id ? { ...c, title: v } : c)))}
                      />
                      <Field
                        label="Issuing Organisation"
                        value={cert.issuer}
                        onChange={(v) => setList(list.map((c) => (c.id === cert.id ? { ...c, issuer: v } : c)))}
                      />
                      <Field
                        label="Issue Date"
                        value={cert.date}
                        onChange={(v) => setList(list.map((c) => (c.id === cert.id ? { ...c, date: v } : c)))}
                      />
                      <Field
                        label="Credential ID (optional)"
                        value={cert.credentialId}
                        onChange={(v) =>
                          setList(list.map((c) => (c.id === cert.id ? { ...c, credentialId: v } : c)))
                        }
                      />
                    </div>
                    <Field
                      label="Verification URL (optional)"
                      value={cert.credentialUrl}
                      onChange={(v) =>
                        setList(list.map((c) => (c.id === cert.id ? { ...c, credentialUrl: v } : c)))
                      }
                    />
                    <TextArea
                      label="Description"
                      rows={2}
                      value={cert.description}
                      onChange={(v) =>
                        setList(list.map((c) => (c.id === cert.id ? { ...c, description: v } : c)))
                      }
                    />
                    <FileUploadControl
                      label="Upload / Replace Certificate File (JPG, JPEG, PNG, WEBP, PDF)"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      currentUrl={cert.fileUrl}
                      currentName={cert.fileName}
                      onUploaded={(res) => {
                        const updated = {
                          ...cert,
                          fileUrl: res.url,
                          fileType: res.mimeType,
                          fileName: res.fileName,
                        };
                        setList(list.map((c) => (c.id === cert.id ? updated : c)));
                        saveCert(updated);
                      }}
                      onClear={() => {
                        const cleared = { ...cert, fileUrl: '', fileType: '', fileName: '' };
                        setList(list.map((c) => (c.id === cert.id ? cleared : c)));
                        saveCert(cleared);
                      }}
                      onError={(msg) => onToast(msg, 'error')}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </AdminCard>
    </div>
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
      degree: 'B.Tech – Computer Science and Engineering (Artificial Intelligence and Machine Learning)',
      field: 'Artificial Intelligence and Machine Learning',
      period: '',
      cgpa: '',
      location: 'India',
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
          className="inline-flex items-center gap-1.5 border border-[#17191C] px-3.5 py-2 text-xs font-semibold text-white"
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
            className="space-y-4 border p-5"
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
                label="Specialization"
                value={edu.field}
                onChange={(v) => setList(list.map((e) => (e.id === edu.id ? { ...e, field: v } : e)))}
              />
              <Field
                label="Academic Period"
                value={edu.period}
                onChange={(v) => setList(list.map((e) => (e.id === edu.id ? { ...e, period: v } : e)))}
              />
              <Field
                label="CGPA / Status"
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
  const customLinks = social.customLinks || [];
  const updateSocial = (patch) =>
    setDraft((prev) => ({ ...prev, social: { ...prev.social, ...patch } }));

  const moveCustom = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= customLinks.length) return;
    const copy = [...customLinks];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    updateSocial({ customLinks: copy });
  };

  return (
    <div className="space-y-6">
      <AdminCard title="Primary Contact & Social Links" subtitle="Update public email, GitHub, LinkedIn, and other platforms.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email Address" type="email" value={social.email} onChange={(v) => updateSocial({ email: v })} />
          <Field label="GitHub URL" value={social.github} onChange={(v) => updateSocial({ github: v })} />
          <Field label="LinkedIn URL" value={social.linkedin} onChange={(v) => updateSocial({ linkedin: v })} />
          <Field label="Website URL (optional)" value={social.website} onChange={(v) => updateSocial({ website: v })} />
          <Field label="X / Twitter URL (optional)" value={social.x} onChange={(v) => updateSocial({ x: v })} />
        </div>
      </AdminCard>

      <AdminCard
        title="Additional Social Platforms"
        subtitle="Add custom social links with platform name, URL, display order, and visibility toggle."
        actions={
          <button
            type="button"
            onClick={() =>
              updateSocial({
                customLinks: [
                  ...customLinks,
                  { id: makeId('soc'), platform: 'Portfolio / Kaggle', url: 'https://', visible: true },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 border border-[#17191C] px-3 py-1.5 text-xs font-semibold text-white"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <Plus className="h-3.5 w-3.5" />
            Add Platform
          </button>
        }
      >
        {customLinks.length === 0 ? (
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            No extra social platforms added yet. Click &ldquo;Add Platform&rdquo; to include Kaggle, Hugging Face, Medium, or others.
          </p>
        ) : (
          <div className="space-y-3">
            {customLinks.map((item, idx) => (
              <div
                key={item.id}
                className="grid items-end gap-3 border p-4 sm:grid-cols-12"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}
              >
                <div className="sm:col-span-4">
                  <Field
                    label="Platform"
                    value={item.platform}
                    onChange={(v) =>
                      updateSocial({
                        customLinks: customLinks.map((l) => (l.id === item.id ? { ...l, platform: v } : l)),
                      })
                    }
                  />
                </div>
                <div className="sm:col-span-5">
                  <Field
                    label="URL"
                    value={item.url}
                    onChange={(v) =>
                      updateSocial({
                        customLinks: customLinks.map((l) => (l.id === item.id ? { ...l, url: v } : l)),
                      })
                    }
                  />
                </div>
                <div className="flex items-center gap-1.5 sm:col-span-3 sm:justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      updateSocial({
                        customLinks: customLinks.map((l) =>
                          l.id === item.id ? { ...l, visible: l.visible === false } : l
                        ),
                      })
                    }
                    className={`border px-2 py-2 text-xs font-semibold ${
                      item.visible !== false ? 'bg-[#DCEFE4] text-emerald-900' : 'bg-amber-100 text-amber-900'
                    }`}
                    title="Toggle visibility"
                  >
                    {item.visible !== false ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => moveCustom(idx, -1)}
                    disabled={idx === 0}
                    className="border p-2 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveCustom(idx, 1)}
                    disabled={idx === customLinks.length - 1}
                    className="border p-2 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateSocial({ customLinks: customLinks.filter((l) => l.id !== item.id) })
                    }
                    className="border border-rose-600/40 bg-rose-50 p-2 text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminCard>
    </div>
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
      subtitle="Visitor inquiries persisted in Turso / SQLite."
      actions={
        backendConnected && (
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-1.5 border border-[#17191C] px-3 py-1.5 text-xs font-semibold"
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
        <p className="text-sm text-rose-700">{error}</p>
      ) : messages.length === 0 ? (
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          No contact messages received yet.
        </p>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className="border p-4"
              style={{
                borderColor: msg.isRead ? 'var(--border-subtle)' : '#2457D6',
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
                      <span className="border border-[#17191C] bg-[#D8EF9B] px-2 py-0.5 font-mono text-[10px] font-bold text-[#17191C]">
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
                    className="border p-1.5 text-xs hover:bg-white"
                    style={{ borderColor: 'var(--border-subtle)' }}
                    title={msg.isRead ? 'Mark unread' : 'Mark read'}
                  >
                    {msg.isRead ? <Mail className="h-3.5 w-3.5" /> : <MailOpen className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(msg.id)}
                    className="border border-rose-600/40 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-600 hover:text-white"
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
      <AdminCard title="SEO & Metadata Settings" subtitle="Manage dynamic page title, meta description, and keywords.">
        <div className="space-y-4">
          <Field
            label="SEO Page Title"
            value={theme.seoTitle}
            onChange={(v) => updateTheme({ seoTitle: v })}
          />
          <TextArea
            label="SEO Meta Description"
            rows={2}
            value={theme.seoDescription}
            onChange={(v) => updateTheme({ seoDescription: v })}
          />
          <Field
            label="SEO Keywords (comma-separated)"
            value={theme.seoKeywords}
            onChange={(v) => updateTheme({ seoKeywords: v })}
          />
        </div>
      </AdminCard>

      <AdminCard title="Studio Theme & Accent Color" subtitle="Light Editorial Studio is active by default.">
        <div className="space-y-6">
          <div>
            <p className="mb-2 text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
              Theme Polarity
            </p>
            <div className="flex gap-3">
              {['light', 'dark'].map((mode) => {
                const active = (theme.mode || 'light') === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => updateTheme({ mode })}
                    className="border-[1.5px] px-4 py-2 text-xs font-bold capitalize"
                    style={{
                      borderColor: active ? '#17191C' : 'var(--border-subtle)',
                      backgroundColor: active ? 'var(--accent-lime)' : 'var(--bg-elevated)',
                      color: active ? '#17191C' : 'var(--text-secondary)',
                    }}
                  >
                    {mode} Mode
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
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
                    className="inline-flex items-center gap-2 border px-3 py-2 text-xs font-semibold"
                    style={{
                      borderColor: active ? '#17191C' : 'var(--border-subtle)',
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <span className="h-3.5 w-3.5 border border-[#17191C]" style={{ backgroundColor: preset.accent }} />
                    {preset.name}
                    {active && <Check className="h-3.5 w-3.5" style={{ color: preset.accent }} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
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
              value={theme.customAccent || '#2457D6'}
              onChange={(e) => updateTheme({ customAccent: e.target.value, useCustomAccent: true })}
              className="h-9 w-14 cursor-pointer border bg-transparent p-0.5"
              style={{ borderColor: 'var(--border-subtle)' }}
            />

            <label className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
              <input
                type="checkbox"
                checked={theme.enableAnimatedBg !== false}
                onChange={(e) => updateTheme({ enableAnimatedBg: e.target.checked })}
                className="accent-[var(--accent)]"
              />
              Subtle Ambient Background Shapes
            </label>
          </div>
        </div>
      </AdminCard>

      <AdminCard title="Data Backup & Restore" subtitle="Export portable JSON snapshots or reset to initial portfolio data.">
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 border border-[#17191C] px-4 py-2 text-xs font-semibold hover:bg-[#17191C] hover:text-white"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON Backup
          </button>

          <label className="inline-flex cursor-pointer items-center gap-2 border border-[#17191C] px-4 py-2 text-xs font-semibold hover:bg-[#17191C] hover:text-white">
            <Upload className="h-3.5 w-3.5" />
            Import JSON Backup
            <input type="file" accept=".json,application/json" onChange={handleImport} className="hidden" />
          </label>

          <button
            type="button"
            onClick={onResetDefault}
            className="inline-flex items-center gap-2 border border-rose-600/40 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-600 hover:text-white"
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
              <p className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                {passMsg}
              </p>
            )}
            <button
              type="submit"
              className="btn-studio-offset inline-flex w-fit items-center gap-2 border border-[#17191C] px-4 py-2 text-xs font-bold text-white"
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
