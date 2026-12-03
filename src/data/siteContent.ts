export interface NavItem {
  label: string;
  href: string;
}

export interface LearningTheme {
  id: string;
  number: string;
  title: string;
  whyItMatters: string;
  summary: string;
  studentOutcomes: string[];
  takeaway: string;
  audience: string;
  imageUrl: string;
}

export interface ActivityFormat {
  id: string;
  title: string;
  cadence: string;
  description: string;
}

export interface SocialLink {
  platform: "LinkedIn" | "GitHub" | "X" | "Website";
  url: string;
}

export interface TeamMember {
  id: string;
  fullName: string;
  roleTitle: string;
  shortBio: string;
  responsibilities: string[];
  skills: string[];
  socialLinks: SocialLink[];
  photoUrl: string | null;
}

export interface PartnershipInterest {
  id: string;
  title: string;
  audience: string;
  description: string;
  howToCollaborate: string[];
}

export const organizationInfo = {
  name: "ንሕናስ AI",
  tagline: "Born to Use AI. Ready to Shape the Future.",
  subtitle: "AI Literacy & Digital Empowerment Initiative",
  location: "Mekelle, Tigray, Ethiopia",
  expansionNote:
    "Starting in five Mekelle high schools (public schools first), then expanding across Tigray.",
  email: "contact@nihnas-ai.org",
  copyrightYear: "2026",
  educationalNotice:
    "Youth-led educational initiative—not a commercial AI company. All student activities are free.",
  socialChannels: [
    { label: "Telegram", handle: "Student learning group & channel" },
    { label: "TikTok", handle: "Short educational videos" },
    { label: "Facebook", handle: "Community & school updates" },
    { label: "LinkedIn", handle: "Partner & initiative updates" },
  ],
} as const;

export const officialSocialLinks = [
  { label: "Nihnas AI Telegram Channel", url: "https://t.me/NihnasAI" },
  { label: "Nihnas AI Community", url: "https://t.me/NihnasAICommunity" },
  { label: "Nihnas AI on LinkedIn", url: "https://linkedin.com/company/nihnas-ai" },
] as const;

export const primaryNavItems: NavItem[] = [
  { label: "About Us", href: "/about" },
  { label: "Programs", href: "/programs" },
  { label: "Events", href: "/events" },
  { label: "Resources", href: "/resources" },
];

export const secondaryNavItems: NavItem[] = [
  { label: "Announcements", href: "/announcements" },
  { label: "Our Team", href: "/team" },
  { label: "Gallery", href: "/gallery" },
  { label: "Recognition", href: "/recognition" },
  { label: "Partnerships", href: "/partnerships" },
  { label: "Contact", href: "/contact" },
];

export const allPublicNavItems: NavItem[] = [
  ...primaryNavItems,
  ...secondaryNavItems,
];

export const heroContent = {
  eyebrow: "Youth-Led Educational Initiative · Mekelle, Tigray",
  headline: "Understand AI. Shape what’s next.",
  sloganLine: "Born to Use AI. Ready to Shape the Future.",
  supportingText:
    "Equipping Grade 9–12 students in Mekelle and across Tigray with practical AI literacy, digital study skills, and safe online habits—free of charge.",
  primaryCta: { label: "Explore Our Programs", href: "/programs" },
  secondaryCta: { label: "Upcoming Events", href: "/events" },
  tertiaryCta: { label: "Partner With Us", href: "/partnerships" },
};

export const visionAndMission = {
  vision:
    "To build a generation of digitally empowered, AI-literate, and responsible young leaders—transforming Tigray into a hub of informed, ethical technology users.",
  mission:
    "To raise practical AI and digital literacy among high-school students through interactive school sessions, relatable storytelling, and continuous digital engagement.",
  generalObjective:
    "Empower Grade 9–12 students with accessible AI literacy so they use technology responsibly, effectively, and ethically.",
  specificObjectives: [
    {
      title: "Promote AI Literacy",
      detail:
        "Explain what AI is, how it works, and how to use it responsibly in school and daily life.",
    },
    {
      title: "Bridge Knowledge & Experience",
      detail:
        "Share university student insights on critical thinking, communication, and academic readiness.",
    },
    {
      title: "Guide Learning Pathways",
      detail:
        "Provide clear roadmaps for online learning platforms, productivity tools, and ethical tech habits.",
    },
    {
      title: "Sustain Digital Engagement",
      detail:
        "Keep students learning beyond campus visits via Telegram, TikTok, and Facebook.",
    },
  ],
};

export const pilotPlanSummary = {
  eyebrow: "Pilot Plan & Timeline",
  heading: "Focused Start in Mekelle High Schools",
  description:
    "Starting with five high schools in Mekelle—prioritizing public schools first—before expanding across Tigray.",
  items: [
    {
      label: "Audience",
      value: "Grade 9–12 (14–18)",
      detail: "Public and private high-school students, prioritizing public schools first.",
    },
    {
      label: "Pilot Scope",
      value: "5 Mekelle Schools",
      detail: "Initial cohort in Mekelle, expanding across Tigray as capacity grows.",
    },
    {
      label: "Session Format",
      value: "60–90 Minutes",
      detail: "Interactive sessions with local-language examples and storytelling.",
    },
    {
      label: "Pilot Target",
      value: "300–500 Students",
      detail: "Proposal estimate (target only, distinct from recorded results).",
    },
  ],
  timeline: [
    {
      period: "November 2026",
      activities: "Finalize learning materials and coordinate visits with five Mekelle schools.",
      expectedResult: "Materials ready and school visits scheduled.",
    },
    {
      period: "December 2026",
      activities: "Deliver 60–90-minute sessions across five schools and gather student feedback.",
      expectedResult: "Five schools reached with pre/post insights.",
    },
    {
      period: "First Phase of 2027",
      activities: "Review pilot feedback and launch the next expansion phase across Tigray.",
      expectedResult: "2027 regional expansion plan announced.",
    },
  ],
  monitoringTargets: [
    { area: "Reach", target: "300–500 students participating in the pilot" },
    { area: "Knowledge", target: "60%+ score improvement from pre- to post-session" },
    { area: "Feedback", target: "80%+ positive student feedback" },
    { area: "Engagement", target: "Active Telegram group and social channel participation" },
  ],
};

export const activityFormats: ActivityFormat[] = [
  {
    id: "school-sessions",
    title: "Interactive School Sessions",
    cadence: "60–90 minute campus workshops",
    description:
      "On-campus sessions in Mekelle high schools explaining AI clearly through live examples and university student mentoring.",
  },
  {
    id: "short-videos",
    title: "Short Educational Videos",
    cadence: "Local-language explainers",
    description:
      "Bite-sized videos on AI basics, study tools, and digital safety shared on Telegram, TikTok, and Facebook.",
  },
  {
    id: "telegram-group",
    title: "Student Telegram Community",
    cadence: "Ongoing digital follow-up",
    description:
      "A dedicated Telegram group sharing learning guides, tools, Q&A, and challenges beyond the classroom.",
  },
];

export const learningThemes: LearningTheme[] = [
  {
    id: "module-1-discovering-ai",
    number: "Module 1",
    title: "Discovering Artificial Intelligence & the Digital Era",
    whyItMatters:
      "Students use AI daily without realizing it—understanding it builds confidence instead of fear.",
    summary:
      "Plain-language explanations of what AI is, everyday examples, and balanced truths on future opportunities.",
    audience: "Grade 9–12 Students",
    studentOutcomes: [
      "What AI really is—simple analogies comparing a digital helper vs. human judgment",
      "Everyday AI in voice assistants, Google Translate, and recommendations",
      "Myths vs. reality around AI and future careers",
      "Why digital literacy drives academic and career readiness",
    ],
    takeaway:
      "Students leave curious and motivated to view AI as a learning opportunity.",
    imageUrl: "/Module%201.png",
  },
  {
    id: "module-2-smarter-learning",
    number: "Module 2",
    title: "Smarter Learning with AI & Prompt Engineering",
    whyItMatters:
      "With the right habits, AI becomes a study partner and creativity booster rather than a shortcut.",
    summary:
      "Practical skills for summarizing notes, asking clear questions (prompting), and avoiding passive copy-pasting.",
    audience: "Grade 9–12 Students",
    studentOutcomes: [
      "Using AI as a study buddy for note summaries, practice quizzes, and languages",
      "Prompt engineering made simple—asking AI clearly like a teacher",
      "Time management, essay brainstorming, and coding exploration",
      "Academic integrity: why copy-pasting harms genuine learning",
    ],
    takeaway:
      "Students gain practical study strategies for schoolwork and personal goals.",
    imageUrl: "/Module%202.png",
  },
  {
    id: "module-3-digital-safety",
    number: "Module 3",
    title: "Digital Safety, Social Media & Smart Online Habits",
    whyItMatters:
      "Online scams and misinformation are common—students need practical digital survival skills.",
    summary:
      "Hands-on habits for protecting personal data, verifying online claims, and turning social apps into learning tools.",
    audience: "Grade 9–12 Students",
    studentOutcomes: [
      "Spotting phishing, fake scholarships, and online scams",
      "Fact-checking news and AI-generated content",
      "Turning TikTok and Facebook into productive learning spaces",
      "Cyber hygiene: strong passwords, privacy settings, and safe downloads",
    ],
    takeaway:
      "Students feel confident, safe, and in control of their digital presence.",
    imageUrl: "/Module%203.png",
  },
];

// Official Founding Team from Appendix A — concise 2-line biographies.
export const foundingTeam: TeamMember[] = [
  {
    id: "founder-alem-desta",
    fullName: "Alem Desta",
    roleTitle: "Founder, Initiative Lead & Presenter",
    shortBio:
      "5th-year Software Engineering student at Mekelle University with NGO, INSA internship, and youth leadership experience.",
    responsibilities: [
      "Lead team strategy and school partnerships",
      "Main speaker and presenter in school sessions",
    ],
    skills: [],
    socialLinks: [
      {
        platform: "LinkedIn",
        url: "https://www.linkedin.com/in/alem-desta/v",
      },
    ],
    photoUrl: "/Alem.png",
  },
  {
    id: "cofounder-angesom-zeru",
    fullName: "Angesom Zeru",
    roleTitle: "Co-Founder, Researcher & Presenter",
    shortBio:
      "5th-year Software Engineering student at Mekelle University with AI research at INSA, simplifying AI concepts for students.",
    responsibilities: [
      "Research AI and digital literacy curriculum",
      "Co-present workshops and explainer videos",
    ],
    skills: [],
    socialLinks: [
      {
        platform: "LinkedIn",
        url: "https://www.linkedin.com/in/angesom-zeru-179367397/",
      },
    ],
    photoUrl: "/Angesom.png",
  },
  {
    id: "cofounder-hlina-ghiwet",
    fullName: "Hlina G/hiwet",
    roleTitle: "Co-Founder & Content Creator",
    shortBio:
      "5th-year Software Engineering student at Mekelle University focused on UI/UX design, events, and visual learning content.",
    responsibilities: [
      "Design educational videos, posters, and visuals",
      "Manage Telegram, TikTok, Facebook, and LinkedIn",
    ],
    skills: [],
    socialLinks: [
      {
        platform: "LinkedIn",
        url: "https://www.linkedin.com/in/hlna-marks/",
      },
    ],
    photoUrl: "/Hlina.png",
  },
];

export const teamRolesReference = [
  {
    role: "Initiative Lead, Speaker & Partnership Manager",
    duties: "Leads strategy, presents at awareness events, and coordinates school & partner relationships.",
  },
  {
    role: "Presenter",
    duties: "Co-presents interactive school workshops and short educational videos.",
  },
  {
    role: "Content Creator",
    duties: "Creates educational videos and visuals for Telegram, TikTok, Facebook, and LinkedIn.",
  },
  {
    role: "Researcher",
    duties: "Prepares accurate, student-friendly AI, digital skills, and online safety materials.",
  },
];

export const partnershipInterests: PartnershipInterest[] = [
  {
    id: "mekelle-high-schools",
    title: "High Schools in Mekelle & Tigray",
    audience: "Public & Private Secondary Schools",
    description:
      "Host free 60–90-minute AI literacy sessions for Grade 9–12 students, prioritizing public schools first.",
    howToCollaborate: [
      "Schedule 60–90-minute campus awareness sessions",
      "Collect pre/post student feedback forms",
      "Connect students to our follow-up Telegram group",
    ],
  },
  {
    id: "university-and-student-orgs",
    title: "Universities, Unions & Tech Communities",
    audience: "Mekelle University & Youth Networks",
    description:
      "Collaborate with student unions, departments, and tech groups to mentor students and expand regional outreach.",
    howToCollaborate: [
      "Support school outreach coordination across Tigray",
      "Review modules and local-language video explainers",
      "Mentor volunteer student presenters",
    ],
  },
  {
    id: "sponsors-and-development-partners",
    title: "Sponsors & Educational Supporters",
    audience: "Non-Commercial & In-Kind Partners",
    description:
      "Support printing of student guides and school-visit logistics so core student programs stay 100% free.",
    howToCollaborate: [
      "Sponsor printed student takeaway guides",
      "Support transport for Mekelle and Tigray school visits",
      "Provide venue, projector, or media support",
    ],
  },
];

export const footerLinks = {
  explore: [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Programs", href: "/programs" },
    { label: "Our Team", href: "/team" },
    { label: "Partnerships", href: "/partnerships" },
    { label: "Contact", href: "/contact" },
  ],
  activities: [
    { label: "Events", href: "/events" },
    { label: "Announcements", href: "/announcements" },
    { label: "Resources", href: "/resources" },
    { label: "Gallery", href: "/gallery" },
    { label: "School Recognition", href: "/recognition" },
    { label: "Admin Dashboard", href: "/admin" },
  ],
};
