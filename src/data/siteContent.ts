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
    "Starting with five high schools in Mekelle—prioritizing public schools first—and expanding gradually across Tigray as partnerships and capacity grow.",
  email: "contact@nihnas-ai.org",
  copyrightYear: "2026",
  educationalNotice:
    "ንሕናስ AI is a youth-led, non-commercial educational initiative. All core student awareness and learning activities are free of charge.",
  socialChannels: [
    { label: "Telegram", handle: "Student learning group & channel (Link editable in Admin)" },
    { label: "TikTok", handle: "Short educational videos in local languages (Link editable in Admin)" },
    { label: "Facebook", handle: "Community updates & educational posts (Link editable in Admin)" },
    { label: "LinkedIn", handle: "Organizational & partner updates (Link editable in Admin)" },
  ],
} as const;

export const primaryNavItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Programs", href: "/programs" },
  { label: "Events", href: "/events" },
  { label: "Announcements", href: "/announcements" },
  { label: "Our Team", href: "/team" },
];

export const secondaryNavItems: NavItem[] = [
  { label: "Resources", href: "/resources" },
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
  headline: "Helping High-School Students Understand and Use AI Responsibly.",
  sloganLine: "Born to Use AI. Ready to Shape the Future.",
  supportingText:
    "ንሕናስ AI equips Grade 9–12 students (ages 14–18)—starting in Mekelle and growing across Tigray—with foundational AI literacy, smarter study tools, and safe online habits through free school sessions, short educational videos, and ongoing Telegram engagement.",
  primaryCta: { label: "Explore Our Programs", href: "/programs" },
  secondaryCta: { label: "Upcoming Events", href: "/events" },
  tertiaryCta: { label: "Partner With Us", href: "/partnerships" },
};

export const visionAndMission = {
  vision:
    "To create a generation of digitally empowered, AI-literate, and responsible young leaders who confidently navigate and shape the future of the digital era — transforming Tigray into a hub of informed, ethical, and innovative technology users.",
  mission:
    "To raise awareness and build practical understanding of Artificial Intelligence and digital literacy among high school students through interactive learning sessions, relatable storytelling, and continuous digital engagement.",
  generalObjective:
    "To raise awareness and understanding of Artificial Intelligence (AI) and the digital era among high school students, empowering them to use technology responsibly, effectively, and ethically.",
  specificObjectives: [
    {
      title: "Promote AI Literacy for All High School Students",
      detail:
        "Equip students with foundational knowledge of AI—what it is, how it works, and its impact on daily life—while fostering responsible use in academic and personal contexts.",
    },
    {
      title: "Bridge the Knowledge and Experience Gap",
      detail:
        "Share real-life experiences as university students, focusing on communication, collaboration, critical thinking, and lessons learned to prepare high-schoolers for future academic and career success.",
    },
    {
      title: "Provide Practical Guidance and Learning Pathways",
      detail:
        "Offer actionable roadmaps on digital skills, online learning platforms, productivity tools, time management, and ethical technology practices.",
    },
    {
      title: "Ensure Continuous Digital Engagement",
      detail:
        "Maintain active educational outreach through Telegram, TikTok, Facebook, and other student-accessible platforms for ongoing learning beyond campus visits.",
    },
  ],
};

export const pilotPlanSummary = {
  eyebrow: "Initial Pilot Plan & Timeline",
  heading: "Starting With Five High Schools in Mekelle",
  description:
    "Our pilot phase focuses on five secondary schools in Mekelle—prioritizing public schools first where access to technology guidance is often most limited—before expanding across Tigray.",
  items: [
    {
      label: "Target Audience",
      value: "Grade 9–12 (Ages 14–18)",
      detail: "Public and private high-school students, prioritizing public schools first.",
    },
    {
      label: "Pilot Scope",
      value: "5 Mekelle Schools",
      detail: "Initial rollout in Mekelle before expanding to other towns and districts across Tigray.",
    },
    {
      label: "Session Format",
      value: "60–90 Minutes",
      detail: "Interactive school-based awareness sessions with storytelling and local-language examples.",
    },
    {
      label: "Pilot Target",
      value: "300–500 Students",
      detail: "Estimated initial pilot reach (monitoring target, distinct from recorded results).",
    },
  ],
  timeline: [
    {
      period: "November 2026",
      activities:
        "Finalize presentations and learning materials; identify and contact target schools; coordinate with school administrations.",
      expectedResult: "Materials prepared and school visits coordinated.",
    },
    {
      period: "December 2026",
      activities:
        "Deliver 60–90-minute AI awareness and digital literacy sessions in five Mekelle schools; collect pre/post questionnaires and feedback.",
      expectedResult: "Five schools reached and feedback gathered to improve future sessions.",
    },
    {
      period: "First Phase of 2027",
      activities:
        "Review pilot findings and announce the next regional implementation plan based on capacity and partnerships.",
      expectedResult: "Follow-up expansion roadmap prepared for 2027.",
    },
  ],
  monitoringTargets: [
    { area: "Reach", target: "At least 300–500 students participating during the pilot phase" },
    { area: "Knowledge", target: "60%+ improvement in post-session questionnaire scores" },
    { area: "Feedback", target: "80%+ positive student satisfaction and motivation feedback" },
    { area: "Engagement", target: "Steady growth and active discussion in the Telegram group and social channels" },
  ],
};

export const activityFormats: ActivityFormat[] = [
  {
    id: "school-sessions",
    title: "School Visits & 60–90 Minute Awareness Sessions",
    cadence: "Interactive on-campus presentations",
    description:
      "Engaging 60–90-minute sessions in selected Mekelle high schools covering what AI is, why it matters, and how to use it responsibly—with live examples and relatable storytelling from university students.",
  },
  {
    id: "short-videos",
    title: "Short Educational Videos for Social Media",
    cadence: "Local-language digital content",
    description:
      "Consistent short, engaging explainer videos in local languages covering AI basics, practical digital study tools, and online safety across Telegram, TikTok, and Facebook.",
  },
  {
    id: "telegram-group",
    title: "Dedicated Telegram Group for Students",
    cadence: "Ongoing digital classroom & bulletin board",
    description:
      "A student follow-up community to share educational videos, useful learning tools, opportunities, Q&A support, and interactive challenges beyond classroom sessions.",
  },
];

export const learningThemes: LearningTheme[] = [
  {
    id: "module-1-discovering-ai",
    number: "Module 1",
    title: "Discovering Artificial Intelligence & the Digital Era",
    whyItMatters:
      "Many students use AI tools daily without realizing it (TikTok recommendations, Google Translate, autocorrect). This module opens their eyes to how AI shapes their world.",
    summary:
      "Simple, relatable explanations of what AI really is—using everyday examples from voice assistants to medical diagnosis—while separating facts from fears.",
    audience: "Grade 9–12 High-School Students",
    studentOutcomes: [
      "What is AI really? Clear analogies contrasting AI as a digital helper vs. the human brain",
      "Everyday AI in action: voice assistants, translation, recommendations, and healthcare",
      "Myths vs. reality: balanced truths addressing fears like 'AI will take all jobs'",
      "Why digital literacy equals future readiness in education, careers, and innovation",
    ],
    takeaway:
      "Students leave curious, less fearful, and motivated to see AI as an opportunity rather than a threat.",
  },
  {
    id: "module-2-smarter-learning",
    number: "Module 2",
    title: "Smarter Learning with AI & Prompt Engineering",
    whyItMatters:
      "Students often lose time online. With the right skills, AI can become a study partner, coach, and creativity booster.",
    summary:
      "Hands-on guidance for using AI responsibly to summarize notes, practice languages, ask clear questions (prompting), and avoid passive copy-pasting.",
    audience: "Grade 9–12 High-School Students",
    studentOutcomes: [
      "AI as a study buddy: summarizing notes, generating quiz questions, and practicing languages",
      "Prompt engineering made simple: asking AI clearly like a teacher, not a casual chat",
      "Boosting productivity: time management, brainstorming essays, coding basics, and career planning",
      "Ethical use: why copy-pasting answers harms learning and how to use AI responsibly for growth",
    ],
    takeaway:
      "Students gain practical study strategies for homework, projects, and personal learning goals.",
  },
  {
    id: "module-3-digital-safety",
    number: "Module 3",
    title: "Digital Safety, Social Media & Smart Online Habits",
    whyItMatters:
      "While AI offers opportunities, the digital world also brings scams, misinformation, and time-wasting traps. Students need practical digital survival skills.",
    summary:
      "Essential online safety and media literacy training helping students protect their accounts, fact-check claims, and turn social platforms into learning spaces.",
    audience: "Grade 9–12 High-School Students",
    studentOutcomes: [
      "Scam spotting: recognizing phishing messages, fake scholarships, and fraudulent job offers",
      "Media literacy: distinguishing verified facts from fake news with fact-checking habits",
      "Social media mastery: turning TikTok and Facebook from distractions into learning tools",
      "Cyber hygiene 101: strong passwords, privacy settings, safe downloads, and personal data care",
    ],
    takeaway:
      "Students leave confident, safe, and in control of their digital presence rather than controlled by it.",
  },
];

// Official Founding Team from Appendix A of the ንሕናስ AI Project Proposal (November 2026).
export const foundingTeam: TeamMember[] = [
  {
    id: "founder-alem-desta",
    fullName: "Alem Desta",
    roleTitle: "Founder, Initiative Lead & Presenter",
    shortBio:
      "5th-year Software Engineering student at Mekelle University with over two years of NGO experience alongside software development and youth leadership. Previously served with the Danish Refugee Council and Solidarités International, completed a software development internship at INSA, and represents Mekelle University in the e-SHE Program's Youth Advisory Group.",
    responsibilities: [
      "Lead the team and oversee planning, strategy, and execution",
      "Main speaker and presenter during school awareness events and videos",
      "Manage relationships with schools, sponsors, and partners",
    ],
    skills: [
      "Initiative Leadership",
      "Software Engineering",
      "Youth & NGO Mobilization",
      "Public Speaking",
    ],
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
      "5th-year Software Engineering student at Mekelle University with experience in AI research and technology development, including an internship at the Information Network Security Administration (INSA) contributing to AI research projects. Leads curriculum research and simplifies complex AI topics for high-school students.",
    responsibilities: [
      "Research key topics in AI, digital skills, and secondary education",
      "Prepare accurate, fact-based materials for speakers and content creation",
      "Co-present in school workshops, events, and educational videos",
    ],
    skills: [
      "AI Research",
      "Software Engineering",
      "Curriculum Research",
      "Technical Presentation",
    ],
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
      "5th-year Software Engineering student at Mekelle University with experience in UI/UX design and event organization within Mekelle University and beyond. Drives visual communication, social media content, and engaging digital learning materials for high-school students.",
    responsibilities: [
      "Create, design, and manage short educational videos, posters, and stories",
      "Manage publishing and engagement on Telegram, TikTok, Facebook, and LinkedIn",
      "Collaborate with researchers and presenters on accessible learning visuals",
    ],
    skills: [
      "UI/UX Design",
      "Content Creation",
      "Event Organization",
      "Visual Communication",
    ],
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
    duties:
      "Leads team strategy and execution, serves as main presenter during awareness sessions and videos, and manages school and partner relationships.",
  },
  {
    role: "Presenter",
    duties:
      "Co-presents in school sessions, workshops, and videos; supports student engagement and presentation delivery.",
  },
  {
    role: "Content Creator",
    duties:
      "Designs and manages educational videos, posters, and social media engagement across Telegram, TikTok, Facebook, and LinkedIn.",
  },
  {
    role: "Researcher",
    duties:
      "Researches AI, digital skills, and online safety topics to ensure all teaching materials are accurate, practical, and aligned with initiative goals.",
  },
];

export const partnershipInterests: PartnershipInterest[] = [
  {
    id: "mekelle-high-schools",
    title: "High Schools in Mekelle & Across Tigray",
    audience: "Public & Private Secondary Schools",
    description:
      "Host free 60–90-minute AI literacy and digital awareness sessions for Grade 9–12 students, with an initial priority on reaching public high schools in Mekelle.",
    howToCollaborate: [
      "Coordinate 60–90-minute sessions during club hours or school assemblies",
      "Support pre- and post-session feedback questionnaires with students",
      "Connect interested students to the follow-up Telegram learning community",
    ],
  },
  {
    id: "university-and-student-orgs",
    title: "University Departments, Student Unions & Tech Communities",
    audience: "Mekelle University & Youth Networks",
    description:
      "Collaborate with university student unions, academic departments, and local technology groups to strengthen mentorship, educational materials, and sustainable outreach.",
    howToCollaborate: [
      "Support outreach coordination with partner schools across Tigray",
      "Review educational modules and local-language learning videos",
      "Facilitate volunteer presenters and student mentoring as the initiative grows",
    ],
  },
  {
    id: "sponsors-and-development-partners",
    title: "Sponsors, NGOs & In-Kind Educational Supporters",
    audience: "Non-Commercial Supporters & Community Partners",
    description:
      "Help cover essential operational costs—such as transportation to schools, printed takeaway materials, and communication—so student sessions stay 100% free.",
    howToCollaborate: [
      "Sponsor printing of student guides and workshop handouts",
      "Support logistics for school visits in Mekelle and expansion across Tigray",
      "Provide in-kind media, venue, or equipment support for student workshops",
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
