export const THEME_PRESETS = [
  {
    id: 'royal',
    name: 'Midnight Royal Blue',
    accent: '#2563EB',
    accentSecondary: '#3B82F6',
    glow: 'rgba(37, 99, 235, 0.22)',
  },
  {
    id: 'electric',
    name: 'Electric Azure',
    accent: '#3B82F6',
    accentSecondary: '#60A5FA',
    glow: 'rgba(59, 130, 246, 0.22)',
  },
  {
    id: 'indigo',
    name: 'Deep Indigo',
    accent: '#4F46E5',
    accentSecondary: '#818CF8',
    glow: 'rgba(79, 70, 229, 0.22)',
  },
  {
    id: 'cyan',
    name: 'Precision Cyan',
    accent: '#0284C7',
    accentSecondary: '#38BDF8',
    glow: 'rgba(2, 132, 199, 0.22)',
  },
  {
    id: 'slate',
    name: 'Titanium Silver',
    accent: '#64748B',
    accentSecondary: '#94A3B8',
    glow: 'rgba(100, 116, 139, 0.22)',
  },
];

export const DEFAULT_PORTFOLIO = {
  profile: {
    name: 'S Ibrahim Khaleel',
    headline: 'AI & ML Engineer | Developer | Innovator',
    intro:
      "I'm a Computer Science Engineering student specializing in Artificial Intelligence and Machine Learning, passionate about developing intelligent solutions, exploring emerging technologies, and building practical applications that solve real-world problems.",
    cyclingRoles: [
      'AI & ML Engineer',
      'Python & Java Developer',
      'Hackathon Innovator',
      'Problem Solver',
    ],
    location: 'Kuppam, Andhra Pradesh, India',
    availability: 'B.Tech CSE (AI & ML) · Kuppam Engineering College',
    photoUrl: '',
  },

  about: {
    heading: 'Building practical AI & software solutions grounded in real-world impact.',
    paragraphs: [
      'I am pursuing a Bachelor of Technology (B.Tech) in Computer Science and Engineering (Artificial Intelligence and Machine Learning) at Kuppam Engineering College.',
      'My technical focus centers on Artificial Intelligence, Machine Learning, Python and Java programming, and full-stack software development—translating algorithmic ideas into clean, dependable applications.',
      'Through national hackathons and collaborative engineering challenges, I continuously explore emerging technologies to design technology-driven solutions for safety, mobility, and everyday problem solving.',
    ],
    highlights: [
      {
        id: 'hl-1',
        label: 'Specialization',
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
        label: 'Core Languages',
        value: 'Python, Java & C',
        detail: 'Software engineering & problem solving',
      },
      {
        id: 'hl-4',
        label: 'Approach',
        value: 'Practical Innovation',
        detail: 'Building technology-driven solutions',
      },
    ],
  },

  skills: [
    { id: 'sk-1', name: 'Python', category: 'Programming', proficiency: 82 },
    { id: 'sk-2', name: 'Java', category: 'Programming', proficiency: 74 },
    { id: 'sk-3', name: 'C', category: 'Programming', proficiency: 75 },
    { id: 'sk-4', name: 'HTML', category: 'Web Development', proficiency: 85 },
    { id: 'sk-5', name: 'CSS', category: 'Web Development', proficiency: 78 },
    { id: 'sk-6', name: 'JavaScript', category: 'Web Development', proficiency: 74 },
    { id: 'sk-7', name: 'React', category: 'Web Development', proficiency: 72 },
    { id: 'sk-8', name: 'Artificial Intelligence', category: 'AI & ML', proficiency: 75 },
    { id: 'sk-9', name: 'Machine Learning', category: 'AI & ML', proficiency: 72 },
    { id: 'sk-10', name: 'Git', category: 'Tools', proficiency: 80 },
    { id: 'sk-11', name: 'GitHub', category: 'Tools', proficiency: 82 },
    { id: 'sk-12', name: 'VS Code', category: 'Tools', proficiency: 84 },
    { id: 'sk-13', name: 'Antigravity', category: 'Tools', proficiency: 80 },
  ],

  projects: [
    {
      id: 'proj-1',
      title: 'RailRoam AI – Intelligent Railway Tourism Planner',
      subtitle: 'AI Travel Companion & Journey Rebalancer',
      category: 'AI & ML',
      description:
        'An AI-powered railway travel companion that combines train tracking, intelligent itinerary planning, delay-based journey rebalancing, tourism discovery, local food exploration, and travel assistance.',
      technologies: ['Python', 'AI / ML', 'Itinerary Engine', 'Real-time Tracking', 'React'],
      achievement: 'Selected among the Top 120 in SBI Youth Ideathon',
      githubUrl: 'https://github.com/ibrahimofficial786',
      demoUrl: '',
      imageUrl: '',
      published: true,
      featured: true,
      year: '2025',
    },
    {
      id: 'proj-2',
      title: 'ACCISENSE',
      subtitle: 'Smart India Hackathon Project',
      category: 'Software & Sensing',
      description:
        'An innovative Smart India Hackathon project focused on solving a real-world problem through technology.',
      technologies: ['Python', 'System Architecture', 'Intelligent Sensing', 'Prototyping'],
      achievement: 'Smart India Hackathon Project',
      githubUrl: 'https://github.com/ibrahimofficial786',
      demoUrl: '',
      imageUrl: '',
      published: true,
      featured: true,
      year: '2024',
    },
    {
      id: 'proj-3',
      title: 'SIF Sentinel',
      subtitle: 'Industrial Serious Injury & Fatality Risk Assessment',
      category: 'AI & Safety Analytics',
      description:
        'An industrial safety solution designed to identify and assess Serious Injury and Fatality potential in industrial operations.',
      technologies: ['Machine Learning', 'Python', 'Risk Assessment', 'Safety Analytics'],
      achievement: '3rd Prize at the hackathon',
      githubUrl: 'https://github.com/ibrahimofficial786',
      demoUrl: '',
      imageUrl: '',
      published: true,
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
        'Selected among the Top 120 teams nationwide for RailRoam AI – Intelligent Railway Tourism Planner.',
      category: 'National Ideathon',
      certificateUrl: '',
      certificateType: '',
    },
    {
      id: 'ach-2',
      title: '3rd Prize – SIF Sentinel Hackathon',
      organization: 'Industrial Safety Innovation Hackathon',
      date: '2025',
      description:
        'Won 3rd Prize at the hackathon for SIF Sentinel, an industrial safety solution identifying Serious Injury and Fatality potential.',
      category: 'Hackathon Award',
      certificateUrl: '',
      certificateType: '',
    },
    {
      id: 'ach-3',
      title: 'ACCISENSE – Smart India Hackathon project',
      organization: 'Smart India Hackathon',
      date: '2024',
      description:
        'Developed ACCISENSE as an innovative Smart India Hackathon project focused on solving a real-world problem through technology.',
      category: 'National Hackathon',
      certificateUrl: '',
      certificateType: '',
    },
    {
      id: 'ach-4',
      title: 'Python Certificate – Spoken Tutorial',
      organization: 'Spoken Tutorial Project, IIT Bombay',
      date: '2024',
      description:
        'Completed Python programming assessment and certification through the Spoken Tutorial training program.',
      category: 'Certification',
      certificateUrl: '',
      certificateType: '',
    },
  ],

  certifications: [
    {
      id: 'cert-1',
      title: 'Python Certificate',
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
      degree: 'Bachelor of Technology',
      field: 'Computer Science and Engineering – Artificial Intelligence and Machine Learning',
      period: '2023 – 2027',
      cgpa: 'Pursuing',
      location: 'Kuppam, Andhra Pradesh',
      details:
        'Specializing in Artificial Intelligence and Machine Learning with core coursework in Python, Java, C, software development, and applied hackathon innovation.',
    },
  ],

  social: {
    email: 'ibrahimkhaleel786hkgn@gmail.com',
    github: 'https://github.com/ibrahimofficial786',
    linkedin: 'https://www.linkedin.com/in/s-ibrahim-khaleel',
    website: '',
    x: '',
  },

  theme: {
    mode: 'dark',
    accentPreset: 'royal',
    customAccent: '#2563EB',
    useCustomAccent: false,
    enableAnimatedBg: true,
    glassIntensity: 'subtle',
  },
};
