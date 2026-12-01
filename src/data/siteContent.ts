export interface NavItem {
  label: string;
  href: string;
}

export interface LearningTheme {
  id: string;
  number: string;
  title: string;
  summary: string;
  studentOutcomes: string[];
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
  slotNumber: number;
  name: string;
  role: string;
  bio: string;
  skills: string[];
  socialLinks: SocialLink[];
  photoAlt: string;
  photoUrl?: string;
  isPlaceholder: boolean;
}

export type EventStatus = "Draft / Planned" | "Upcoming" | "Registration Open" | "Completed";

export interface EventItem {
  slug: string;
  title: string;
  description: string;
  fullDetails: string;
  dateLabel: string;
  timeLabel: string;
  location: string;
  category: string;
  status: EventStatus;
  imageLabel: string;
  imageUrl?: string;
  registrationDetails: {
    eligibility: string;
    capacityNote: string;
    cost: string;
    actionLabel: string;
    isConnected: boolean;
  };
  isSampleDraft: boolean;
}

export type AnnouncementStatus = "Draft / Editable" | "Published" | "Archived";

export interface AnnouncementAttachment {
  name: string;
  fileType: string;
  note: string;
  url?: string;
}

export interface AnnouncementItem {
  slug: string;
  title: string;
  summary: string;
  body: string[];
  dateLabel: string;
  location?: string;
  category: string;
  status: AnnouncementStatus;
  imageLabel: string;
  imageUrl?: string;
  attachments?: AnnouncementAttachment[];
  relatedEventSlug?: string;
  registrationLabel?: string;
  isSampleDraft: boolean;
}

export type ResourceType = "Guide" | "Presentation" | "Video" | "External Link" | "Worksheet";

export interface ResourceItem {
  id: string;
  title: string;
  theme: string;
  type: ResourceType;
  description: string;
  audience: string;
  fileInfo: string;
  url?: string;
  isDraftPlaceholder: boolean;
}

export type GalleryMediaType = "Photo" | "Video";

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  dateLabel: string;
  location: string;
  mediaType: GalleryMediaType;
  aspectClass?: string;
  mediaUrl?: string;
  isPlaceholder: boolean;
}

export interface PartnershipInterest {
  id: string;
  title: string;
  audience: string;
  description: string;
  howToCollaborate: string[];
}

export interface VerifiedImpactMetric {
  id: string;
  label: string;
  value: string;
  verifiedByAdmin: boolean;
}

export const organizationInfo = {
  name: "ንሕናስ AI",
  tagline: "Born to Use AI. Ready to Shape the Future.",
  subtitle: "AI Literacy & Digital Empowerment Initiative",
  location: "Mekelle, Tigray, Ethiopia",
  expansionNote:
    "Starting with high schools in Mekelle and expanding across Tigray as capacity and partnerships grow.",
  email: "contact@nihnas-ai.org",
  phonePlaceholder: "+251 [Official Phone Pending]",
  copyrightYear: "2026",
  educationalNotice:
    "ንሕናስ AI is a youth-led, non-commercial educational initiative. Core student awareness activities are free.",
  socialChannels: [
    { label: "Telegram Channel", handle: "Pending official handle (Editable in Admin)" },
    { label: "YouTube (Short Videos)", handle: "Pending official channel (Editable in Admin)" },
    { label: "LinkedIn", handle: "Pending official page (Editable in Admin)" },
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
  { label: "Certificates", href: "/certificates" },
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
    "ንሕናስ AI empowers Grade 9–12 students—starting in Mekelle and growing across Tigray—with practical AI literacy, digital learning skills, and smart online habits through free, interactive school sessions.",
  primaryCta: { label: "Explore Our Programs", href: "/programs" },
  secondaryCta: { label: "Upcoming Events", href: "/events" },
  tertiaryCta: { label: "Partner With Us", href: "/partnerships" },
  imagePlaceholderLabel:
    "Hero Photo Slot — Mekelle Grade 9–12 students in an interactive AI literacy session",
};

export const pilotPlanSummary = {
  eyebrow: "Proposed Initial Pilot Plan",
  heading: "Focused Start in Mekelle High Schools",
  description:
    "Our initial rollout is intentionally focused so every school session is interactive, well-supported, and accessible to secondary students.",
  items: [
    {
      label: "Target Audience",
      value: "Grade 9–12 Students",
      detail: "Designed specifically for secondary school learners, explained in accessible language.",
    },
    {
      label: "Pilot Scope",
      value: "5 Schools in Mekelle",
      detail: "Proposed initial cohort across five secondary schools, expanding across Tigray as capacity grows.",
    },
    {
      label: "Session Format",
      value: "60–90 Minutes",
      detail: "Interactive school-based awareness sessions plus short educational videos and digital follow-up.",
    },
    {
      label: "Pilot Estimate",
      value: "300–500 Students",
      detail: "Proposal estimate for initial pilot participation (not yet a completed achievement).",
    },
  ],
};

// Impact counters are intentionally empty until verified by an administrator in Part 3.
export const verifiedImpactMetrics: VerifiedImpactMetric[] = [];

export const activityFormats: ActivityFormat[] = [
  {
    id: "school-sessions",
    title: "Interactive School-Based Awareness Sessions",
    cadence: "60–90 minute campus workshops",
    description:
      "In-person, discussion-driven sessions hosted with partner high schools in Mekelle—encouraging curiosity, questions, and hands-on critical thinking.",
  },
  {
    id: "short-videos",
    title: "Short Educational Videos",
    cadence: "Accessible bite-sized explainers",
    description:
      "Clear, student-friendly video explainers breaking down AI concepts, study techniques, and digital safety habits for easy revision outside the classroom.",
  },
  {
    id: "digital-engagement",
    title: "Continued Student Engagement via Digital Platforms",
    cadence: "Ongoing learning community",
    description:
      "Follow-up prompts, shared learning guides, and responsible Q&A through accessible digital channels after each school visit.",
  },
];

export const learningThemes: LearningTheme[] = [
  {
    id: "discovering-ai",
    number: "Theme 01",
    title: "Discovering AI and the Digital Era",
    summary:
      "Demystifying artificial intelligence in plain, accessible language so students understand what AI is, where it shows up in everyday technology, and how human judgment stays central.",
    audience: "Grade 9–12 High-School Students",
    studentOutcomes: [
      "Understand foundational AI concepts without intimidating technical jargon",
      "Separate real capabilities of AI systems from hype and misconceptions",
      "Explore how digital literacy supports future study and career pathways",
    ],
  },
  {
    id: "smarter-learning",
    number: "Theme 02",
    title: "Smarter Learning with AI and Prompt Engineering",
    summary:
      "Practical guidance on using AI and digital study tools thoughtfully—asking clearer questions (prompting), checking outputs critically, and strengthening independent learning rather than copying.",
    audience: "Grade 9–12 High-School Students",
    studentOutcomes: [
      "Write clear, structured prompts for study support, summaries, and concept explanations",
      "Verify answers against textbooks and classroom instruction instead of trusting blindly",
      "Use digital tools to foster creativity, problem-solving, and academic integrity",
    ],
  },
  {
    id: "digital-safety",
    number: "Theme 03",
    title: "Digital Safety, Social Media, and Smart Online Habits",
    summary:
      "Building practical awareness around online privacy, misinformation, social media algorithms, respectful digital citizenship, and healthy technology balance.",
    audience: "Grade 9–12 High-School Students & Clubs",
    studentOutcomes: [
      "Protect personal data, passwords, and digital identity online",
      "Spot manipulated media, scams, and unreliable claims on social platforms",
      "Develop intentional, productive, and responsible daily online habits",
    ],
  },
];

// Up to 5 founding team profile slots. Clearly marked as editable placeholders—no invented people.
export const foundingTeam: TeamMember[] = [
  {
    id: "founder-slot-1",
    slotNumber: 1,
    name: "Founding Member Slot 1",
    role: "Role / Title (Editable via Admin)",
    bio: "Editable placeholder biography. Replace via the admin dashboard with verified details for founding team member 1.",
    skills: ["AI Literacy", "School Outreach", "Program Coordination"],
    socialLinks: [],
    photoAlt: "Circular portrait placeholder for Founding Member Slot 1",
    isPlaceholder: true,
  },
  {
    id: "founder-slot-2",
    slotNumber: 2,
    name: "Founding Member Slot 2",
    role: "Role / Title (Editable via Admin)",
    bio: "Editable placeholder biography. Replace via the admin dashboard with verified details for founding team member 2.",
    skills: ["Curriculum Design", "Prompt Engineering", "Student Workshops"],
    socialLinks: [],
    photoAlt: "Circular portrait placeholder for Founding Member Slot 2",
    isPlaceholder: true,
  },
  {
    id: "founder-slot-3",
    slotNumber: 3,
    name: "Founding Member Slot 3",
    role: "Role / Title (Editable via Admin)",
    bio: "Editable placeholder biography. Replace via the admin dashboard with verified details for founding team member 3.",
    skills: ["Digital Safety", "Online Ethics", "Youth Mentorship"],
    socialLinks: [],
    photoAlt: "Circular portrait placeholder for Founding Member Slot 3",
    isPlaceholder: true,
  },
  {
    id: "founder-slot-4",
    slotNumber: 4,
    name: "Founding Member Slot 4",
    role: "Role / Title (Editable via Admin)",
    bio: "Editable placeholder biography. Replace via the admin dashboard with verified details for founding team member 4.",
    skills: ["Educational Videos", "Digital Media", "Student Engagement"],
    socialLinks: [],
    photoAlt: "Circular portrait placeholder for Founding Member Slot 4",
    isPlaceholder: true,
  },
  {
    id: "founder-slot-5",
    slotNumber: 5,
    name: "Founding Member Slot 5",
    role: "Role / Title (Editable via Admin)",
    bio: "Editable placeholder biography. Replace via the admin dashboard with verified details for founding team member 5.",
    skills: ["Operations", "Communications", "Partnerships"],
    socialLinks: [],
    photoAlt: "Circular portrait placeholder for Founding Member Slot 5",
    isPlaceholder: true,
  },
];

// Clearly identified as Draft / Sample placeholders until scheduled by administrators.
export const sampleEvents: EventItem[] = [
  {
    slug: "mekelle-pilot-school-session-template",
    title: "Mekelle High-School AI Literacy Pilot Session (Draft Template)",
    description:
      "Editable draft placeholder representing a 60–90 minute interactive awareness session for Grade 9–12 students in Mekelle.",
    fullDetails:
      "This is a sample/draft event layout aligned with the ንሕናስ AI pilot proposal (five schools in Mekelle, 60–90-minute sessions covering Discovering AI, Smarter Learning & Prompting, and Digital Safety). Actual dates, host school names, and registration windows will be published by administrators once confirmed with participating schools.",
    dateLabel: "Date pending school confirmation",
    timeLabel: "60–90 minutes (Draft format)",
    location: "Partner High School · Mekelle, Tigray (Pending)",
    category: "School Awareness Session",
    status: "Draft / Planned",
    imageLabel: "Event Photo Placeholder — High-school workshop room in Mekelle",
    registrationDetails: {
      eligibility: "Grade 9–12 students at the host high school (Free participation)",
      capacityNote: "Target 60–100 students per pilot school session (Proposal estimate)",
      cost: "Free of charge",
      actionLabel: "Student Registration (Connects in Part 3)",
      isConnected: false,
    },
    isSampleDraft: true,
  },
  {
    slug: "digital-safety-student-club-workshop-draft",
    title: "Digital Safety & Smart Online Habits Workshop (Draft Template)",
    description:
      "Editable draft placeholder for a focused school-club session on social media literacy, privacy, and responsible technology use.",
    fullDetails:
      "This draft template demonstrates how club-level workshops will be presented once confirmed. Topics center on Theme 3 (Digital safety, social media, and smart online habits) with open Q&A and takeaway study guides.",
    dateLabel: "Date pending confirmation",
    timeLabel: "60–90 minutes (Draft format)",
    location: "Mekelle, Tigray (Venue pending)",
    category: "Digital Safety Workshop",
    status: "Draft / Planned",
    imageLabel: "Event Photo Placeholder — Student digital safety discussion",
    registrationDetails: {
      eligibility: "Grade 9–12 students and school ICT/STEM club members",
      capacityNote: "Capacity set per host school room",
      cost: "Free of charge",
      actionLabel: "Student Registration (Connects in Part 3)",
      isConnected: false,
    },
    isSampleDraft: true,
  },
];

// Clearly identified as Draft / Editable placeholders until published by administrators.
export const sampleAnnouncements: AnnouncementItem[] = [
  {
    slug: "mekelle-five-school-pilot-plan-draft",
    title: "Preparing Our Five-School AI Literacy Pilot in Mekelle (Draft)",
    summary:
      "Editable announcement template outlining the proposed five-school pilot plan for Grade 9–12 students in Mekelle.",
    body: [
      "This is an editable draft announcement based on the ንሕናስ AI initiative proposal. Our initial pilot is planned across five high schools in Mekelle, delivering free 60–90-minute interactive sessions reaching an estimated 300–500 students.",
      "Once host school schedules are finalized and approved by school leadership, confirmed dates, session topics, and student sign-up links will be published here through the admin dashboard.",
    ],
    dateLabel: "Draft · Date pending publication",
    location: "Mekelle, Tigray",
    category: "Pilot Update",
    status: "Draft / Editable",
    imageLabel: "Announcement Image Placeholder — Pilot planning visual",
    attachments: [
      {
        name: "Pilot-Program-Overview-Placeholder.pdf",
        fileType: "PDF Document",
        note: "Attachment slot — upload official summary file via Admin CMS in Part 3",
      },
    ],
    relatedEventSlug: "mekelle-pilot-school-session-template",
    registrationLabel: "View Related Pilot Session Template",
    isSampleDraft: true,
  },
  {
    slug: "educational-video-series-preview-draft",
    title: "Short Educational Video Series in Preparation (Draft)",
    summary:
      "Draft announcement placeholder for upcoming short videos introducing AI concepts and smart digital study habits.",
    body: [
      "Alongside in-person school awareness sessions, ንሕናስ AI plans to publish short educational videos designed for Grade 9–12 students.",
      "Topics will align with our three core learning themes—Discovering AI, Smarter Learning with AI and Prompt Engineering, and Digital Safety—so students can revisit concepts anytime.",
    ],
    dateLabel: "Draft · Date pending publication",
    category: "Learning Media",
    status: "Draft / Editable",
    imageLabel: "Announcement Image Placeholder — Video series preview",
    attachments: [],
    isSampleDraft: true,
  },
];

export const sampleResources: ResourceItem[] = [
  {
    id: "res-discovering-ai",
    title: "Discovering AI and the Digital Era — Student Starter Guide (Draft)",
    theme: "Discovering AI and the Digital Era",
    type: "Guide",
    description:
      "Plain-language introduction explaining what artificial intelligence is, everyday examples, and why critical thinking matters.",
    audience: "Grade 9–12 Students",
    fileInfo: "PDF slot · Pending upload in Part 3",
    isDraftPlaceholder: true,
  },
  {
    id: "res-prompt-engineering",
    title: "Smarter Learning & Prompt Engineering Checklist (Draft)",
    theme: "Smarter Learning with AI and Prompt Engineering",
    type: "Worksheet",
    description:
      "Practical examples showing how students can ask clearer questions, compare outputs with textbooks, and avoid passive copying.",
    audience: "Grade 9–12 Students",
    fileInfo: "Worksheet slot · Pending upload in Part 3",
    isDraftPlaceholder: true,
  },
  {
    id: "res-digital-safety",
    title: "Digital Safety, Social Media & Smart Online Habits Brief (Draft)",
    theme: "Digital Safety, Social Media, and Smart Online Habits",
    type: "Guide",
    description:
      "Student checklist covering account privacy, evaluating viral claims, and building balanced daily technology habits.",
    audience: "Students & School Clubs",
    fileInfo: "PDF slot · Pending upload in Part 3",
    isDraftPlaceholder: true,
  },
  {
    id: "res-short-videos",
    title: "Short Educational Video Series Playlist (Planned)",
    theme: "All Themes",
    type: "Video",
    description:
      "Placeholder link for upcoming short educational videos supporting school-based awareness sessions.",
    audience: "High-School Learners",
    fileInfo: "Video link slot · Pending publication",
    isDraftPlaceholder: true,
  },
  {
    id: "res-educator-overview",
    title: "Host School Session Guide for Teachers & Principals (Draft)",
    theme: "School Partnerships",
    type: "Presentation",
    description:
      "Outline of the 60–90-minute session agenda, classroom setup needs, and learning goals for host schools in Mekelle.",
    audience: "Teachers & School Administrators",
    fileInfo: "Deck slot · Pending upload in Part 3",
    isDraftPlaceholder: true,
  },
];

export const sampleGallery: GalleryItem[] = [
  {
    id: "gal-1",
    title: "School Awareness Session Photo Slot 1",
    caption:
      "Placeholder for genuine photographs from interactive 60–90-minute high-school sessions in Mekelle.",
    dateLabel: "Pending first pilot session",
    location: "Mekelle, Tigray",
    mediaType: "Photo",
    isPlaceholder: true,
  },
  {
    id: "gal-2",
    title: "Student Group Discussion Photo Slot 2",
    caption:
      "Placeholder for student group activities and Q&A moments during school visits.",
    dateLabel: "Pending first pilot session",
    location: "Mekelle, Tigray",
    mediaType: "Photo",
    isPlaceholder: true,
  },
  {
    id: "gal-3",
    title: "Short Educational Video Slot 1",
    caption:
      "Placeholder for short educational videos introducing Theme 1: Discovering AI and the digital era.",
    dateLabel: "In preparation",
    location: "Digital Learning Media",
    mediaType: "Video",
    isPlaceholder: true,
  },
  {
    id: "gal-4",
    title: "Digital Safety & Prompting Video Slot 2",
    caption:
      "Placeholder for short student-friendly explainer videos on smart study prompting and online safety.",
    dateLabel: "In preparation",
    location: "Digital Learning Media",
    mediaType: "Video",
    isPlaceholder: true,
  },
];

export const partnershipInterests: PartnershipInterest[] = [
  {
    id: "mekelle-high-schools",
    title: "High Schools in Mekelle & Across Tigray",
    audience: "School Directors, Vice Principals & ICT/STEM Teachers",
    description:
      "Partner with ንሕናስ AI to host free 60–90-minute AI literacy and digital awareness sessions for Grade 9–12 students during club hours or scheduled school assemblies.",
    howToCollaborate: [
      "Host a pilot awareness session for Grade 9–12 cohorts",
      "Connect student ICT/STEM clubs with follow-up learning resources",
      "Share educator feedback to tailor examples for local classrooms",
    ],
  },
  {
    id: "educational-community",
    title: "Educators, Youth Networks & Community Spaces",
    audience: "Teachers, Youth Organizations & Local Libraries",
    description:
      "Collaborate to co-host student workshops, share physical learning venues, or help distribute printed and digital study guides.",
    howToCollaborate: [
      "Provide accessible venues or projector/audio equipment for sessions",
      "Help translate and refine educational materials for students",
      "Support responsible regional expansion beyond Mekelle as capacity grows",
    ],
  },
  {
    id: "mentors-supporters",
    title: "Technical Mentors & Educational Supporters",
    audience: "Educators, Technologists & Non-Commercial Supporters",
    description:
      "Support curriculum review, short educational video production, or logistical needs so core student awareness sessions remain free.",
    howToCollaborate: [
      "Review age-appropriate AI literacy and online safety guides",
      "Assist with student session facilitation and educational video creation",
      "Support printing of student takeaway handouts",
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
    { label: "Certificate Verification", href: "/certificates" },
    { label: "Admin Dashboard (Phase 3)", href: "/admin" },
  ],
};
