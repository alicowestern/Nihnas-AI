import { z } from "zod";

export const contentStatusSchema = z.enum([
  "draft",
  "pending_review",
  "published",
  "archived",
]);

export const eventStatusSchema = z.enum([
  "draft",
  "pending_review",
  "published",
  "completed",
  "cancelled",
  "archived",
]);

export const adminRoleSchema = z.enum([
  "founder",
  "administrator",
  "content_editor",
]);

export const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must use lowercase letters, numbers, and hyphens.");

export const optionalSafeUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) => !val || val.startsWith("https://") || val.startsWith("http://") || val.startsWith("/"),
    "URL must start with https://, http://, or /"
  );

// ---------------------------------------------------------------------------
// Public Forms
// ---------------------------------------------------------------------------
export const contactSubmissionSchema = z.object({
  senderName: z.string().trim().min(2, "Full name is required.").max(120),
  contactInfo: z
    .string()
    .trim()
    .min(5, "Please provide a valid email address or phone number.")
    .max(160),
  organization: z.string().trim().max(160).optional().default(""),
  inquiryType: z.enum([
    "school-session",
    "partnership",
    "resources",
    "general",
  ]),
  message: z
    .string()
    .trim()
    .min(10, "Please share a brief message (at least 10 characters).")
    .max(2500),
  honeypot: z.string().optional().default(""),
});

export const eventRegistrationSchema = z
  .object({
    eventId: z.string().uuid("Invalid event identifier."),
    studentFullName: z
      .string()
      .trim()
      .min(2, "Student name is required.")
      .max(120),
    gradeLevel: z.enum(["Grade 9", "Grade 10", "Grade 11", "Grade 12", "Teacher / Educator"]),
    schoolName: z.string().trim().min(2, "School name is required.").max(160),
    contactEmail: z
      .string()
      .trim()
      .email("Enter a valid email address.")
      .optional()
      .or(z.literal("")),
    contactPhone: z.string().trim().max(40).optional().default(""),
    parentGuardianContact: z.string().trim().max(120).optional().default(""),
    consentConfirmed: z.literal(true, {
      message: "Consent and privacy acknowledgment is required.",
    }),
    customAnswers: z.record(z.string(), z.string().max(400)).optional().default({}),
    honeypot: z.string().optional().default(""),
  })
  .refine(
    (val) => Boolean(val.contactEmail?.trim() || val.contactPhone?.trim() || val.parentGuardianContact?.trim()),
    {
      message: "Please provide at least one contact method (email, phone, or parent/guardian contact).",
      path: ["contactPhone"],
    }
  );

export function buildRegistrationDedupeKey(params: {
  studentFullName: string;
  schoolName: string;
  contactEmail?: string;
  contactPhone?: string;
}): string {
  const normName = params.studentFullName.trim().toLowerCase().replace(/\s+/g, " ");
  const normSchool = params.schoolName.trim().toLowerCase().replace(/\s+/g, " ");
  const contact = (params.contactEmail || params.contactPhone || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "");
  return `${normName}::${normSchool}::${contact}`;
}

export const adminRecognitionSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(3).max(180),
  issuingSchoolOrOrg: z.string().trim().min(2).max(180),
  recognitionType: z.enum([
    "Certificate of Appreciation",
    "Letter of Recognition",
    "Award",
    "Other",
  ]),
  receivedDate: z.string().trim().min(8).max(30),
  relatedSessionOrProgram: z.string().trim().max(180).nullable().optional(),
  description: z.string().trim().min(5).max(1200),
  documentPath: z.string().trim().max(400).nullable().optional(),
  documentMimeType: z.string().trim().max(100).nullable().optional(),
  displayOrder: z.number().int().min(1).max(200).default(1),
  status: contentStatusSchema.default("draft"),
});

// ---------------------------------------------------------------------------
// Admin Content & Operations Schemas
// ---------------------------------------------------------------------------
export const customEventFieldSchema = z.object({
  id: z.string().trim().min(1).max(40),
  label: z.string().trim().min(1).max(100),
  type: z.enum(["text", "textarea", "select"]),
  required: z.boolean().default(false),
  options: z.array(z.string().trim().max(80)).optional(),
});

export const adminEventSchema = z.object({
  id: z.string().uuid().optional(),
  slug: slugSchema,
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(10).max(500),
  fullDetails: z.string().trim().min(10).max(5000),
  category: z.string().trim().min(2).max(80),
  bannerImagePath: z.string().trim().max(400).nullable().optional(),
  eventDate: z.string().trim().max(30).nullable().optional(),
  startTime: z.string().trim().max(40).nullable().optional(),
  endTime: z.string().trim().max(40).nullable().optional(),
  venue: z.string().trim().min(2).max(200),
  targetAudience: z.string().trim().min(2).max(160),
  registrationOpensAt: z.string().trim().nullable().optional(),
  registrationClosesAt: z.string().trim().nullable().optional(),
  capacity: z.number().int().positive().max(10000).nullable().optional(),
  registrationEnabled: z.boolean().default(false),
  customFields: z.array(customEventFieldSchema).max(10).default([]),
  status: eventStatusSchema.default("draft"),
});

export const adminAnnouncementSchema = z.object({
  id: z.string().uuid().optional(),
  slug: slugSchema,
  title: z.string().trim().min(3).max(180),
  summary: z.string().trim().min(10).max(500),
  body: z.string().trim().min(10).max(8000),
  category: z.string().trim().min(2).max(80),
  imagePath: z.string().trim().max(400).nullable().optional(),
  attachmentPath: z.string().trim().max(400).nullable().optional(),
  attachmentName: z.string().trim().max(180).nullable().optional(),
  location: z.string().trim().max(160).nullable().optional(),
  relatedEventId: z.string().uuid().nullable().optional(),
  registrationLink: optionalSafeUrlSchema.nullable().optional(),
  status: contentStatusSchema.default("draft"),
});

export const adminTeamMemberSchema = z.object({
  id: z.string().uuid().optional(),
  fullName: z.string().trim().min(2).max(120),
  roleTitle: z.string().trim().min(2).max(120),
  shortBio: z.string().trim().min(10).max(600),
  photoPath: z.string().trim().max(400).nullable().optional(),
  skills: z.array(z.string().trim().min(1).max(50)).max(8).default([]),
  socialLinks: z
    .array(
      z.object({
        platform: z.enum(["LinkedIn", "GitHub", "X", "Website"]),
        url: optionalSafeUrlSchema,
      })
    )
    .max(4)
    .default([]),
  displayOrder: z.number().int().min(1).max(20).default(1),
  status: contentStatusSchema.default("draft"),
});

export const adminProgramSchema = z.object({
  id: z.string().uuid().optional(),
  slug: slugSchema,
  themeLabel: z.string().trim().min(2).max(40),
  title: z.string().trim().min(3).max(160),
  summary: z.string().trim().min(10).max(1000),
  audience: z.string().trim().min(2).max(120),
  outcomes: z.array(z.string().trim().min(2).max(300)).max(8).default([]),
  imagePath: z.string().trim().max(400).nullable().optional(),
  displayOrder: z.number().int().min(1).max(50).default(1),
  status: contentStatusSchema.default("draft"),
});

export const adminResourceSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(3).max(180),
  description: z.string().trim().min(10).max(1000),
  themeCategory: z.string().trim().min(2).max(120),
  resourceType: z.enum(["Guide", "Presentation", "Video", "External Link", "Worksheet"]),
  audience: z.string().trim().min(2).max(120),
  filePath: z.string().trim().max(400).nullable().optional(),
  externalUrl: optionalSafeUrlSchema.nullable().optional(),
  status: contentStatusSchema.default("draft"),
});

export const adminGallerySchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(3).max(180),
  caption: z.string().trim().min(5).max(600),
  mediaType: z.enum(["photo", "video"]),
  mediaPath: z.string().trim().max(400).nullable().optional(),
  externalVideoUrl: optionalSafeUrlSchema.nullable().optional(),
  activityDate: z.string().trim().max(30).nullable().optional(),
  location: z.string().trim().max(160).nullable().optional(),
  status: contentStatusSchema.default("draft"),
});

export const adminSchoolRecordSchema = z.object({
  id: z.string().uuid().optional(),
  schoolName: z.string().trim().min(2).max(180),
  cityOrZone: z.string().trim().min(2).max(100),
  sessionDate: z.string().trim().min(8).max(30),
  sessionTopic: z.string().trim().min(2).max(180),
  targetGradeRange: z.string().trim().min(2).max(60),
  attendanceTotal: z.number().int().min(0).max(10000),
  activityReport: z.string().trim().min(5).max(5000),
  preSessionSummary: z.string().trim().max(2000).optional().default(""),
  postSessionSummary: z.string().trim().max(2000).optional().default(""),
  feedbackSummary: z.string().trim().max(2000).optional().default(""),
  isArchived: z.boolean().default(false),
});

export const adminImpactMetricSchema = z.object({
  id: z.string().uuid().optional(),
  metricKey: slugSchema,
  label: z.string().trim().min(2).max(120),
  recordedValue: z.string().trim().min(1).max(80),
  targetValue: z.string().trim().max(80).nullable().optional(),
  notes: z.string().trim().max(500).nullable().optional(),
  isPublished: z.boolean().default(false),
});

export const adminSiteSettingsSchema = z.object({
  organizationName: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(3).max(240),
  subtitle: z.string().trim().min(3).max(240),
  location: z.string().trim().min(2).max(160),
  expansionNote: z.string().trim().min(5).max(500),
  educationalNotice: z.string().trim().min(5).max(500),
  officialEmail: z.string().trim().email(),
  officialPhone: z.string().trim().max(60).nullable().optional(),
  logoPath: z.string().trim().max(400).nullable().optional(),
  heroEyebrow: z.string().trim().min(2).max(160),
  heroHeadline: z.string().trim().min(5).max(240),
  heroSupportingText: z.string().trim().min(10).max(600),
  heroImagePath: z.string().trim().max(400).nullable().optional(),
});

// ---------------------------------------------------------------------------
// File Upload Validation
// ---------------------------------------------------------------------------
const PUBLIC_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
  "application/pdf",
  "video/mp4",
  "video/webm",
]);

const PRIVATE_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
const EXTENSIONS_BY_MIME_TYPE: Record<string, ReadonlySet<string>> = {
  "image/jpeg": new Set(["jpg", "jpeg"]),
  "image/png": new Set(["png"]),
  "image/webp": new Set(["webp"]),
  "image/svg+xml": new Set(["svg"]),
  "application/pdf": new Set(["pdf"]),
  "video/mp4": new Set(["mp4"]),
  "video/webm": new Set(["webm"]),
};

export function validateUploadFile(params: {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  bucket: "public-media" | "private-records";
}): { ok: true; safeExtension: string } | { ok: false; error: string } {
  const { fileName, mimeType, sizeBytes, bucket } = params;

  if (sizeBytes <= 0 || sizeBytes > MAX_UPLOAD_BYTES) {
    return { ok: false, error: "File size must be between 1 byte and 10 MB." };
  }

  const allowedSet = bucket === "public-media" ? PUBLIC_MIME_TYPES : PRIVATE_MIME_TYPES;
  if (!allowedSet.has(mimeType)) {
    return {
      ok: false,
      error: `Unsupported file type (${mimeType}) for ${bucket}.`,
    };
  }

  const extMatch = fileName.toLowerCase().match(/\.([a-z0-9]+)$/);
  const ext = extMatch?.[1] ?? "";
  if (!ext || /[^a-z0-9]/.test(ext)) {
    return { ok: false, error: "Invalid file extension." };
  }
  if (!EXTENSIONS_BY_MIME_TYPE[mimeType]?.has(ext)) {
    return { ok: false, error: "File extension does not match its declared type." };
  }

  return { ok: true, safeExtension: ext };
}

/** Verifies file signatures before accepting an admin upload. */
export function validateUploadContent(params: {
  mimeType: string;
  bytes: Uint8Array;
}): { ok: true } | { ok: false; error: string } {
  const { mimeType, bytes } = params;
  const startsWith = (...signature: number[]) =>
    signature.every((byte, index) => bytes[index] === byte);
  const asciiAt = (offset: number, length: number) =>
    String.fromCharCode(...bytes.subarray(offset, offset + length));

  let matches = false;
  switch (mimeType) {
    case "image/jpeg":
      matches = startsWith(0xff, 0xd8, 0xff);
      break;
    case "image/png":
      matches = startsWith(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
      break;
    case "image/webp":
      matches = asciiAt(0, 4) === "RIFF" && asciiAt(8, 4) === "WEBP";
      break;
    case "application/pdf":
      matches = asciiAt(0, 5) === "%PDF-";
      break;
    case "video/mp4":
      matches = asciiAt(4, 4) === "ftyp";
      break;
    case "video/webm":
      matches = startsWith(0x1a, 0x45, 0xdf, 0xa3);
      break;
    case "image/svg+xml": {
      const text = new TextDecoder().decode(bytes.subarray(0, Math.min(bytes.length, 4096)));
      matches = /^\uFEFF?\s*(?:<\?xml\b[^?]*\?>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg(?:\s|>)/i.test(
        text
      );
      break;
    }
    default:
      return { ok: false, error: "Unsupported file content type." };
  }

  return matches
    ? { ok: true }
    : { ok: false, error: "File contents do not match the declared type." };
}
