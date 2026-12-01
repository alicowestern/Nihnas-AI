-- ============================================================================
-- ንሕናስ AI — Default Seed Data (Safe, Non-Fabricated Proposal Content)
-- ============================================================================
-- Run AFTER 0001_initial_schema.sql.
-- Note: Events, announcements, team profiles, resources, and gallery items are
-- seeded as 'draft' so no unconfirmed placeholders appear publicly until
-- reviewed and published by an administrator.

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
  'Starting with high schools in Mekelle and expanding across Tigray as capacity and partnerships grow.',
  'ንሕናስ AI is a youth-led, non-commercial educational initiative. Core student awareness activities are free.',
  'contact@nihnas-ai.org',
  NULL,
  '[
    {"label": "Telegram Channel", "url": ""},
    {"label": "YouTube (Short Videos)", "url": ""},
    {"label": "LinkedIn", "url": ""}
  ]'::jsonb,
  'Youth-Led Educational Initiative · Mekelle, Tigray',
  'Helping High-School Students Understand and Use AI Responsibly.',
  'ንሕናስ AI empowers Grade 9–12 students—starting in Mekelle and growing across Tigray—with practical AI literacy, digital learning skills, and smart online habits through free, interactive school sessions.',
  '[
    {"label": "Target Audience", "value": "Grade 9–12 Students", "detail": "Designed specifically for secondary school learners, explained in accessible language."},
    {"label": "Pilot Scope", "value": "5 Schools in Mekelle", "detail": "Proposed initial cohort across five secondary schools, expanding across Tigray as capacity grows."},
    {"label": "Session Format", "value": "60–90 Minutes", "detail": "Interactive school-based awareness sessions plus short educational videos and digital follow-up."},
    {"label": "Pilot Estimate", "value": "300–500 Students", "detail": "Proposal estimate for initial pilot participation (not yet a completed achievement)."}
  ]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- Core Learning Themes (Programs) published from the approved proposal
INSERT INTO public.programs (slug, theme_label, title, summary, audience, outcomes, display_order, status, published_at)
VALUES
  (
    'discovering-ai-and-the-digital-era',
    'Theme 01',
    'Discovering AI and the Digital Era',
    'Demystifying artificial intelligence in plain, accessible language so students understand what AI is, where it shows up in everyday technology, and how human judgment stays central.',
    'Grade 9–12 High-School Students',
    '["Understand foundational AI concepts without intimidating technical jargon","Separate real capabilities of AI systems from hype and misconceptions","Explore how digital literacy supports future study and career pathways"]'::jsonb,
    1,
    'published',
    now()
  ),
  (
    'smarter-learning-with-ai-and-prompt-engineering',
    'Theme 02',
    'Smarter Learning with AI and Prompt Engineering',
    'Practical guidance on using AI and digital study tools thoughtfully—asking clearer questions (prompting), checking outputs critically, and strengthening independent learning rather than copying.',
    'Grade 9–12 High-School Students',
    '["Write clear, structured prompts for study support, summaries, and concept explanations","Verify answers against textbooks and classroom instruction instead of trusting blindly","Use digital tools to foster creativity, problem-solving, and academic integrity"]'::jsonb,
    2,
    'published',
    now()
  ),
  (
    'digital-safety-social-media-and-smart-online-habits',
    'Theme 03',
    'Digital Safety, Social Media, and Smart Online Habits',
    'Building practical awareness around online privacy, misinformation, social media algorithms, respectful digital citizenship, and healthy technology balance.',
    'Grade 9–12 High-School Students & Clubs',
    '["Protect personal data, passwords, and digital identity online","Spot manipulated media, scams, and unreliable claims on social platforms","Develop intentional, productive, and responsible daily online habits"]'::jsonb,
    3,
    'published',
    now()
  )
ON CONFLICT (slug) DO NOTHING;

-- Editable website page summaries (published defaults)
INSERT INTO public.site_pages (slug, title, eyebrow, summary, body_sections, status, published_at)
VALUES
  (
    'about',
    'Who We Are at ንሕናስ AI',
    'About Us',
    'A youth-led AI Literacy & Digital Empowerment Initiative in Tigray, Ethiopia—helping high-school students understand AI, learn with digital tools, and build responsible online habits.',
    '[
      {"heading": "An Educational Initiative—Not a Commercial AI Company", "body": "ንሕናስ AI exists to give Grade 9–12 high-school students clear, accessible guidance on artificial intelligence and everyday technology. We explain AI in plain language while encouraging curiosity, critical thinking, creativity, and responsible use."},
      {"heading": "Initial Focus and Regional Vision", "body": "Our initial focus begins with secondary schools in Mekelle, with plans to expand across other parts of Tigray as team capacity and school partnerships grow. Core student awareness activities are free."}
    ]'::jsonb,
    'published',
    now()
  )
ON CONFLICT (slug) DO NOTHING;
