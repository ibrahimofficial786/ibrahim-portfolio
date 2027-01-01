export const THEME_PRESETS = [
  {
    id: 'indigo',
    name: 'Electric Indigo',
    accent: '#6366F1',
    accentSecondary: '#818CF8',
    glow: 'rgba(99, 102, 241, 0.22)',
  },
  {
    id: 'cobalt',
    name: 'Cobalt Blue',
    accent: '#3B82F6',
    accentSecondary: '#60A5FA',
    glow: 'rgba(59, 130, 246, 0.22)',
  },
  {
    id: 'violet',
    name: 'Deep Violet',
    accent: '#8B5CF6',
    accentSecondary: '#A78BFA',
    glow: 'rgba(139, 92, 246, 0.22)',
  },
  {
    id: 'cyan',
    name: 'Neural Cyan',
    accent: '#06B6D4',
    accentSecondary: '#22D3EE',
    glow: 'rgba(6, 182, 212, 0.22)',
  },
  {
    id: 'emerald',
    name: 'Signal Emerald',
    accent: '#10B981',
    accentSecondary: '#34D399',
    glow: 'rgba(16, 185, 129, 0.22)',
  },
];

export const DEFAULT_PORTFOLIO = {
  profile: {
    name: 'Syed Ibrahim Khaleel',
    headline: 'AI & ML Engineer | Developer | Innovator',
    intro:
      "I'm a Computer Science Engineering student passionate about Artificial Intelligence, Machine Learning, and building technology-driven solutions to real-world problems.",
    cyclingRoles: [
      'AI/ML Enthusiast',
      'Python Developer',
      'Problem Solver',
      'Technology Innovator',
    ],
    location: 'Kuppam, Andhra Pradesh, India',
    availability: 'Open to AI/ML Internships & Research Collaborations',
    photoUrl: '',
    resumeUrl: '',
    resumeFileName: '',
  },

  about: {
    heading: 'Engineering intelligent systems grounded in real-world impact.',
    paragraphs: [
      'I am pursuing my Bachelor of Technology (B.Tech) in Computer Science and Engineering with a specialization in Artificial Intelligence and Machine Learning at Kuppam Engineering College.',
      'My technical foundation spans Python, Java, C programming, and modern software development, with a strong focus on applying AI and Machine Learning to practical, high-impact challenges.',
      'Driven by hackathons and rapid prototyping, I enjoy collaborating in multidisciplinary teams to turn ambitious concepts into reliable, user-centric software solutions.',
    ],
    highlights: [
      {
        id: 'hl-1',
        label: 'Focus Area',
        value: 'AI & Machine Learning',
        detail: 'Applied intelligence & decision systems',
      },
      {
        id: 'hl-2',
        label: 'Recognition',
        value: 'National Hackathons',
        detail: 'SBI Youth Ideathon Top 120 & 3rd Prize Winner',
      },
      {
        id: 'hl-3',
        label: 'Core Stack',
        value: 'Python, Java & Web',
        detail: 'End-to-end engineering from model to UI',
      },
      {
        id: 'hl-4',
        label: 'Mindset',
        value: 'Problem Solver',
        detail: 'Practical solutions with emerging tech',
      },
    ],
  },

  skills: [
    { id: 'sk-1', name: 'Python', category: 'Languages', proficiency: 82 },
    { id: 'sk-2', name: 'Java', category: 'Languages', proficiency: 74 },
    { id: 'sk-3', name: 'C Programming', category: 'Languages', proficiency: 75 },
    { id: 'sk-4', name: 'HTML', category: 'Frontend', proficiency: 85 },
    { id: 'sk-5', name: 'CSS', category: 'Frontend', proficiency: 78 },
    { id: 'sk-6', name: 'JavaScript', category: 'Frontend', proficiency: 74 },
    { id: 'sk-7', name: 'Artificial Intelligence', category: 'AI & ML', proficiency: 75 },
    { id: 'sk-8', name: 'Machine Learning', category: 'AI & ML', proficiency: 72 },
    { id: 'sk-9', name: 'Git and GitHub', category: 'Tools', proficiency: 80 },
    { id: 'sk-10', name: 'Problem Solving', category: 'Core CS', proficiency: 80 },
  ],

  projects: [
    {
      id: 'proj-1',
      title: 'RailRoam AI',
      subtitle: 'Intelligent Railway Tourism Planner',
      description:
        'An AI-powered railway travel companion designed to make railway journeys smarter by integrating train tracking, intelligent itinerary planning, delay-based journey rebalancing, tourism discovery, local food exploration, and travel assistance.',
      technologies: ['Python', 'AI / ML', 'Itinerary Engine', 'Real-time Tracking', 'Web App'],
      achievement: 'Selected among the Top 120 in SBI Youth Ideathon',
      githubUrl: 'https://github.com/syedibrahimkhaleel',
      demoUrl: '',
      imageUrl: '',
      featured: true,
      year: '2025',
    },
    {
      id: 'proj-2',
      title: 'ACCISENSE',
      subtitle: 'Smart India Hackathon Innovation',
      description:
        'An innovative project developed for the Smart India Hackathon, focused on solving a real-world problem through technology with rapid sensing, intelligent detection, and actionable response workflows.',
      technologies: ['AI Concepts', 'System Design', 'Sensors & Logic', 'Rapid Prototyping'],
      achievement: 'Smart India Hackathon Participation',
      githubUrl: 'https://github.com/syedibrahimkhaleel',
      demoUrl: '',
      imageUrl: '',
      featured: true,
      year: '2024',
    },
    {
      id: 'proj-3',
      title: 'SIF Sentinel',
      subtitle: 'Industrial Serious Injury & Fatality Risk Assessment',
      description:
        'A smart industrial safety solution designed to identify and assess Serious Injury and Fatality (SIF) potential in industrial operations, empowering safety teams with proactive hazard intelligence.',
      technologies: ['Machine Learning', 'Safety Analytics', 'Risk Scoring', 'Python'],
      achievement: 'Won 3rd Prize at the Hackathon',
      githubUrl: 'https://github.com/syedibrahimkhaleel',
      demoUrl: '',
      imageUrl: '',
      featured: true,
      year: '2025',
    },
  ],

  achievements: [
    {
      id: 'ach-1',
      title: 'Top 120 – SBI Youth Ideathon',
      organization: 'State Bank of India (SBI Youth Ideathon)',
      date: '2025',
      description:
        'Selected among the Top 120 teams nationwide for RailRoam AI, an intelligent railway tourism and delay-rebalancing travel companion.',
      category: 'National Ideathon',
      certificateUrl: '',
      certificateType: '',
    },
    {
      id: 'ach-2',
      title: '3rd Prize – SIF Sentinel Hackathon',
      organization: 'Industrial Innovation Hackathon',
      date: '2025',
      description:
        'Awarded 3rd Prize for engineering SIF Sentinel, an intelligent system to detect and evaluate Serious Injury and Fatality (SIF) potential in industrial environments.',
      category: 'Hackathon Award',
      certificateUrl: '',
      certificateType: '',
    },
    {
      id: 'ach-3',
      title: 'Smart India Hackathon Participation – ACCISENSE',
      organization: 'Ministry of Education / Smart India Hackathon',
      date: '2024',
      description:
        'Designed and pitched ACCISENSE as part of a collaborative engineering team addressing real-world safety and operational challenges.',
      category: 'National Hackathon',
      certificateUrl: '',
      certificateType: '',
    },
    {
      id: 'ach-4',
      title: 'Python Certification – Spoken Tutorial',
      organization: 'Spoken Tutorial Project, IIT Bombay',
      date: '2024',
      description:
        'Successfully completed Python programming assessment and certification through the Spoken Tutorial training program.',
      category: 'Technical Certification',
      certificateUrl: '',
      certificateType: '',
    },
  ],

  certifications: [
    {
      id: 'cert-1',
      title: 'Python Programming Training & Assessment',
      issuer: 'Spoken Tutorial, IIT Bombay',
      date: '2024',
      credentialUrl: 'https://spoken-tutorial.org/',
      fileUrl: '',
      fileType: '',
      fileName: '',
    },
  ],

  education: [
    {
      id: 'edu-1',
      institution: 'Kuppam Engineering College',
      degree: 'Bachelor of Technology (B.Tech)',
      field: 'Computer Science and Engineering – Artificial Intelligence and Machine Learning',
      period: '2023 – 2027',
      cgpa: 'Pursuing',
      location: 'Kuppam, Andhra Pradesh',
      details:
        'Focused on Artificial Intelligence, Machine Learning, Data Structures & Algorithms, Python & Java Programming, and applied hackathon innovation.',
    },
  ],

  experiences: [
    {
      id: 'exp-1',
      title: 'SBI Youth Ideathon — Finalist Cohort (Top 120)',
      type: 'Innovation Competition',
      organization: 'State Bank of India',
      date: '2025',
      description:
        'Ideated, validated, and pitched RailRoam AI across competitive national evaluation rounds, refining product architecture and user impact.',
    },
    {
      id: 'exp-2',
      title: 'SIF Sentinel Hackathon — 3rd Place Team',
      type: 'Hackathon',
      organization: 'SIF Sentinel Innovation Challenge',
      date: '2025',
      description:
        'Collaborated under tight time constraints to architect an industrial safety risk-assessment prototype identifying Serious Injury and Fatality precursors.',
    },
    {
      id: 'exp-3',
      title: 'Smart India Hackathon — Team ACCISENSE',
      type: 'Team Collaboration',
      organization: 'Smart India Hackathon',
      date: '2024',
      description:
        'Worked in an agile student team to research problem statements, define technical architecture, and build the ACCISENSE prototype.',
    },
    {
      id: 'exp-4',
      title: 'Continuous AI/ML & Software Craftsmanship',
      type: 'Personal Development',
      organization: 'Independent Study & Workshops',
      date: 'Ongoing',
      description:
        'Actively participating in technical workshops, coding practice, and hands-on experimentation with emerging AI/ML frameworks and developer tooling.',
    },
  ],

  social: {
    email: 'syedibrahimkhaleel@example.com',
    github: 'https://github.com/syedibrahimkhaleel',
    linkedin: 'https://www.linkedin.com/in/syedibrahimkhaleel',
    website: '',
    x: '',
  },

  theme: {
    mode: 'dark',
    accentPreset: 'indigo',
    customAccent: '#6366F1',
    useCustomAccent: false,
    enableAnimatedBg: true,
    glassIntensity: 'subtle',
  },
};
