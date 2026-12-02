-- ============================================================================
-- ንሕናስ AI — Default Seed Data (Aligned with Official Project Proposal)
-- ============================================================================
-- Run AFTER 0001_initial_schema.sql.

INSERT INTO public.site_settings (
  id,
  organization_name,
  tagline,
  subtitle,
  location,
  expansion_note,
  educational_notice,
  official_email,
  official_phone,
  social_links,
  hero_eyebrow,
  hero_headline,
  hero_supporting_text,
  pilot_plan_items
)
VALUES (
  'default',
  'ንሕናስ AI',
  'Born to Use AI. Ready to Shape the Future.',
  'AI Literacy & Digital Empowerment Initiative',
  'Mekelle, Tigray, Ethiopia',
  'Starting with five high schools in Mekelle—prioritizing public schools first—and expanding gradually across Tigray as partnerships and capacity grow.',
  'ንሕናስ AI is a youth-led, non-commercial educational initiative. All core student awareness and learning activities are free of charge.',
  'contact@nihnas-ai.org',
  NULL,
  '[
    {"label": "Telegram", "url": ""},
    {"label": "TikTok", "url": ""},
    {"label": "Facebook", "url": ""},
    {"label": "LinkedIn", "url": ""}
  ]'::jsonb,
  'Youth-Led Educational Initiative · Mekelle, Tigray',
  'Helping High-School Students Understand and Use AI Responsibly.',
  'ንሕናስ AI equips Grade 9–12 students (ages 14–18)—starting in Mekelle and growing across Tigray—with foundational AI literacy, smarter study tools, and safe online habits through free school sessions, short educational videos, and ongoing Telegram engagement.',
  '[
    {"label": "Target Audience", "value": "Grade 9–12 (Ages 14–18)", "detail": "Public and private high-school students, prioritizing public schools first."},
    {"label": "Pilot Scope", "value": "5 Mekelle Schools", "detail": "Initial rollout in Mekelle before expanding to other towns and districts across Tigray."},
    {"label": "Session Format", "value": "60–90 Minutes", "detail": "Interactive school-based awareness sessions with storytelling and local-language examples."},
    {"label": "Pilot Target", "value": "300–500 Students", "detail": "Estimated initial pilot reach (monitoring target, distinct from recorded results)."}
  ]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- Exact 3 Learning Modules from the Official Proposal
INSERT INTO public.programs (slug, theme_label, title, summary, audience, outcomes, display_order, status, published_at)
VALUES
  (
    'module-1-discovering-ai',
    'Module 1',
    'Discovering Artificial Intelligence & the Digital Era',
    'Simple, relatable explanations of what AI really is—using everyday examples from voice assistants to medical diagnosis—while separating facts from fears.',
    'Grade 9–12 High-School Students',
    '["What is AI really? Clear analogies contrasting AI as a digital helper vs. the human brain","Everyday AI in action: voice assistants, translation, recommendations, and healthcare","Myths vs. reality: balanced truths addressing fears like AI will take all jobs","Why digital literacy equals future readiness in education, careers, and innovation"]'::jsonb,
    1,
    'published',
    now()
  ),
  (
    'module-2-smarter-learning',
    'Module 2',
    'Smarter Learning with AI & Prompt Engineering',
    'Hands-on guidance for using AI responsibly to summarize notes, practice languages, ask clear questions (prompting), and avoid passive copy-pasting.',
    'Grade 9–12 High-School Students',
    '["AI as a study buddy: summarizing notes, generating quiz questions, and practicing languages","Prompt engineering made simple: asking AI clearly like a teacher, not a casual chat","Boosting productivity: time management, brainstorming essays, coding basics, and career planning","Ethical use: why copy-pasting answers harms learning and how to use AI responsibly for growth"]'::jsonb,
    2,
    'published',
    now()
  ),
  (
    'module-3-digital-safety',
    'Module 3',
    'Digital Safety, Social Media & Smart Online Habits',
    'Essential online safety and media literacy training helping students protect their accounts, fact-check claims, and turn social platforms into learning spaces.',
    'Grade 9–12 High-School Students',
    '["Scam spotting: recognizing phishing messages, fake scholarships, and fraudulent job offers","Media literacy: distinguishing verified facts from fake news with fact-checking habits","Social media mastery: turning TikTok and Facebook from distractions into learning tools","Cyber hygiene 101: strong passwords, privacy settings, safe downloads, and personal data care"]'::jsonb,
    3,
    'published',
    now()
  )
ON CONFLICT (slug) DO NOTHING;

-- Founding Team Profiles from Appendix A of the Project Proposal
INSERT INTO public.team_members (full_name, role_title, short_bio, photo_path, skills, social_links, display_order, status)
SELECT
  v.full_name,
  v.role_title,
  v.short_bio,
  v.photo_path,
  v.skills,
  v.social_links,
  v.display_order,
  'published'::public.content_status
FROM (
  VALUES
    (
      'Alem Desta',
      'Founder, Initiative Lead & Presenter',
      '5th-year Software Engineering student at Mekelle University with over two years of NGO experience alongside software development and youth leadership. Previously served with the Danish Refugee Council and Solidarités International, completed a software development internship at INSA, and represents Mekelle University in the e-SHE Program''s Youth Advisory Group.',
      '/Alem.png',
      '["Initiative Leadership","Software Engineering","Youth & NGO Mobilization","Public Speaking"]'::jsonb,
      '[{"platform":"LinkedIn","url":"https://www.linkedin.com/in/alem-desta/v"}]'::jsonb,
      1
    ),
    (
      'Angesom Zeru',
      'Co-Founder, Researcher & Presenter',
      '5th-year Software Engineering student at Mekelle University with experience in AI research and technology development, including an internship at the Information Network Security Administration (INSA) contributing to AI research projects. Leads curriculum research and simplifies complex AI topics for high-school students.',
      '/Angesom.png',
      '["AI Research","Software Engineering","Curriculum Research","Technical Presentation"]'::jsonb,
      '[{"platform":"LinkedIn","url":"https://www.linkedin.com/in/angesom-zeru-179367397/"}]'::jsonb,
      2
    ),
    (
      'Hlina G/hiwet',
      'Co-Founder & Content Creator',
      '5th-year Software Engineering student at Mekelle University with experience in UI/UX design and event organization within Mekelle University and beyond. Drives visual communication, social media content, and engaging digital learning materials for high-school students.',
      '/Hlina.png',
      '["UI/UX Design","Content Creation","Event Organization","Visual Communication"]'::jsonb,
      '[{"platform":"LinkedIn","url":"https://www.linkedin.com/in/hlna-marks/"}]'::jsonb,
      3
    )
) AS v(full_name, role_title, short_bio, photo_path, skills, social_links, display_order)
WHERE NOT EXISTS (
  SELECT 1 FROM public.team_members tm WHERE tm.full_name = v.full_name
);

-- Editable website page summaries (published defaults)
INSERT INTO public.site_pages (slug, title, eyebrow, summary, body_sections, status, published_at)
VALUES
  (
    'about',
    'Who We Are at ንሕናስ AI',
    'About Us',
    'A youth-led AI Literacy & Digital Empowerment Initiative founded by Mekelle University Software Engineering students—helping high-school students in Tigray understand AI, use digital tools effectively, and build safe online habits.',
    '[
      {"heading": "Background & Rationale", "body": "In Tigray, conflict, educational disruption, limited resources, and unequal access to digital infrastructure have created challenges for students seeking to engage with emerging technologies. As Mekelle University students who experienced these challenges firsthand, the founding team shares knowledge and practical guidance with Grade 9–12 students."},
      {"heading": "Vision & Mission", "body": "Our vision is to create a generation of digitally empowered, AI-literate, and responsible young leaders who confidently navigate and shape the future of the digital era — transforming Tigray into a hub of informed, ethical, and innovative technology users."}
    ]'::jsonb,
    'published',
    now()
  )
ON CONFLICT (slug) DO NOTHING;
