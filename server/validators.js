const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanStr(val, maxLen = 2000) {
  if (val === null || val === undefined) return '';
  return String(val).trim().slice(0, maxLen);
}

function isSafeUrlOrPath(val) {
  if (!val) return true;
  if (val.startsWith('/uploads/')) return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function validateProfilePayload(body = {}) {
  const profile = body.profile ?? body;
  const about = body.about ?? {};

  const name = cleanStr(profile.name, 120);
  const headline = cleanStr(profile.headline, 200);
  const heroTitle = cleanStr(profile.heroTitle, 240);
  const intro = cleanStr(profile.intro, 2000);

  if (name.length < 2) {
    return { error: 'Display name must be at least 2 characters.' };
  }
  if (headline.length < 2) {
    return { error: 'Professional identity / headline must be at least 2 characters.' };
  }

  const photoUrl = cleanStr(profile.photoUrl, 1000);
  if (!isSafeUrlOrPath(photoUrl)) {
    return { error: 'Invalid profile photo URL.' };
  }

  const cyclingRoles = Array.isArray(profile.cyclingRoles)
    ? profile.cyclingRoles.map((r) => cleanStr(r, 80)).filter(Boolean)
    : [];

  const paragraphs = Array.isArray(about.paragraphs)
    ? about.paragraphs.map((p) => cleanStr(p, 3000)).filter(Boolean)
    : [];

  const highlights = Array.isArray(about.highlights)
    ? about.highlights.map((h) => ({
        id: cleanStr(h.id, 80) || makeId('hl'),
        label: cleanStr(h.label, 80),
        value: cleanStr(h.value, 120),
        detail: cleanStr(h.detail, 240),
      }))
    : null;

  return {
    data: {
      profile: {
        name,
        headline,
        heroTitle: heroTitle || 'Building ideas into intelligent experiences.',
        intro,
        cyclingRoles,
        location: cleanStr(profile.location, 160),
        availability: cleanStr(profile.availability, 200),
        photoUrl,
      },
      about: {
        heading: cleanStr(about.heading, 300),
        paragraphs,
        highlights,
      },
    },
  };
}

export function validateSkillPayload(body = {}) {
  const name = cleanStr(body.name, 100);
  const category = cleanStr(body.category, 80) || 'Programming';
  const proficiency = body.proficiency === undefined ? 75 : Number(body.proficiency);
  const proficiencyLabel = cleanStr(body.proficiencyLabel, 120);
  const description = cleanStr(body.description, 400);

  if (name.length < 1) return { error: 'Skill name is required.' };
  if (!Number.isFinite(proficiency) || proficiency < 0 || proficiency > 100) {
    return { error: 'Proficiency must be a number between 0 and 100.' };
  }

  return {
    data: {
      id: cleanStr(body.id, 80) || makeId('sk'),
      name,
      category,
      proficiency: Math.round(proficiency),
      proficiencyLabel,
      description,
    },
  };
}

export function validateProjectPayload(body = {}) {
  const title = cleanStr(body.title, 160);
  const description = cleanStr(body.description, 4000);
  if (title.length < 2) return { error: 'Project title must be at least 2 characters.' };
  if (description.length < 5) return { error: 'Project description must be at least 5 characters.' };

  const githubUrl = cleanStr(body.githubUrl, 500);
  const demoUrl = cleanStr(body.demoUrl, 500);
  const imageUrl = cleanStr(body.imageUrl, 1000);

  if (!isSafeUrlOrPath(githubUrl) || !isSafeUrlOrPath(demoUrl) || !isSafeUrlOrPath(imageUrl)) {
    return { error: 'Project URLs must be valid http(s) links or uploaded /uploads/ paths.' };
  }

  const technologies = Array.isArray(body.technologies)
    ? body.technologies.map((t) => cleanStr(t, 60)).filter(Boolean)
    : [];

  return {
    data: {
      id: cleanStr(body.id, 80) || makeId('proj'),
      title,
      subtitle: cleanStr(body.subtitle, 200),
      category: cleanStr(body.category, 80) || 'AI & ML',
      description,
      technologies,
      achievement: cleanStr(body.achievement, 240),
      githubUrl,
      demoUrl,
      imageUrl,
      published: body.published !== false,
      featured: body.featured !== false,
      year: cleanStr(body.year, 30),
    },
  };
}

export function validateAchievementPayload(body = {}) {
  const title = cleanStr(body.title, 200);
  if (title.length < 2) return { error: 'Achievement title is required.' };

  const certificateUrl = cleanStr(body.certificateUrl, 1000);
  const imageUrl = cleanStr(body.imageUrl, 1000);
  const supportingLink = cleanStr(body.supportingLink, 500);
  if (!isSafeUrlOrPath(certificateUrl) || !isSafeUrlOrPath(imageUrl) || !isSafeUrlOrPath(supportingLink)) {
    return { error: 'Invalid achievement image, certificate, or supporting link URL.' };
  }

  return {
    data: {
      id: cleanStr(body.id, 80) || makeId('ach'),
      title,
      organization: cleanStr(body.organization, 200),
      date: cleanStr(body.date, 60),
      description: cleanStr(body.description, 2000),
      category: cleanStr(body.category, 100),
      imageUrl,
      certificateUrl,
      certificateType: cleanStr(body.certificateType, 100),
      supportingLink,
    },
  };
}

export function validateCertificationPayload(body = {}) {
  const title = cleanStr(body.title, 200);
  if (title.length < 2) return { error: 'Certification title is required.' };

  const credentialUrl = cleanStr(body.credentialUrl, 500);
  const fileUrl = cleanStr(body.fileUrl, 1000);
  if (!isSafeUrlOrPath(credentialUrl) || !isSafeUrlOrPath(fileUrl)) {
    return { error: 'Invalid certification or file URL.' };
  }

  return {
    data: {
      id: cleanStr(body.id, 80) || makeId('cert'),
      title,
      issuer: cleanStr(body.issuer, 200),
      date: cleanStr(body.date, 60),
      description: cleanStr(body.description, 1200),
      credentialId: cleanStr(body.credentialId, 120),
      credentialUrl,
      fileUrl,
      fileType: cleanStr(body.fileType, 100),
      fileName: cleanStr(body.fileName, 200),
      published: body.published !== false,
    },
  };
}

export function validateEducationPayload(body = {}) {
  const institution = cleanStr(body.institution, 200);
  const degree = cleanStr(body.degree, 200);
  if (institution.length < 2) return { error: 'Institution name is required.' };
  if (degree.length < 2) return { error: 'Degree is required.' };

  return {
    data: {
      id: cleanStr(body.id, 80) || makeId('edu'),
      institution,
      degree,
      field: cleanStr(body.field, 240),
      period: cleanStr(body.period, 80),
      cgpa: cleanStr(body.cgpa, 60),
      location: cleanStr(body.location, 160),
      details: cleanStr(body.details, 2000),
    },
  };
}

export function validateSocialPayload(body = {}) {
  const email = cleanStr(body.email, 160);
  if (email && !EMAIL_REGEX.test(email)) {
    return { error: 'Please enter a valid email address.' };
  }

  const github = cleanStr(body.github, 400);
  const linkedin = cleanStr(body.linkedin, 400);
  const website = cleanStr(body.website, 400);
  const x = cleanStr(body.x, 400);

  if (
    !isSafeUrlOrPath(github) ||
    !isSafeUrlOrPath(linkedin) ||
    !isSafeUrlOrPath(website) ||
    !isSafeUrlOrPath(x)
  ) {
    return { error: 'Social links must be valid http(s) URLs.' };
  }

  const customLinks = Array.isArray(body.customLinks)
    ? body.customLinks
        .map((item) => ({
          id: cleanStr(item.id, 80) || makeId('soc'),
          platform: cleanStr(item.platform, 80),
          url: cleanStr(item.url, 400),
          visible: item.visible !== false,
        }))
        .filter((item) => item.platform && isSafeUrlOrPath(item.url))
    : [];

  return {
    data: { email, github, linkedin, website, x, customLinks },
  };
}

export function validateThemePayload(body = {}) {
  const mode = body.mode === 'dark' ? 'dark' : 'light';
  const accentPreset = cleanStr(body.accentPreset, 40) || 'cobalt';
  const customAccent = /^#[0-9a-fA-F]{6}$/.test(String(body.customAccent || ''))
    ? String(body.customAccent)
    : '#2457D6';

  return {
    data: {
      mode,
      accentPreset,
      customAccent,
      useCustomAccent: Boolean(body.useCustomAccent),
      enableAnimatedBg: body.enableAnimatedBg !== false,
      glassIntensity: cleanStr(body.glassIntensity, 40) || 'subtle',
      seoTitle: cleanStr(body.seoTitle, 180),
      seoDescription: cleanStr(body.seoDescription, 400),
      seoKeywords: cleanStr(body.seoKeywords, 400),
    },
  };
}
