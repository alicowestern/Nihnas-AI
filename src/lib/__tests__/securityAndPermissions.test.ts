import { describe, expect, it } from "vitest";
import {
  canSetContentStatus,
  hasCapability,
  validateAdminUserChange,
} from "@/lib/auth/permissions";
import { checkRateLimit, resetRateLimiterForTests } from "@/lib/security/rateLimit";
import { escapeCsvCell } from "@/lib/security/csv";
import {
  adminRecognitionSchema,
  buildRegistrationDedupeKey,
  contactSubmissionSchema,
  eventRegistrationSchema,
  validateUploadFile,
} from "@/lib/security/validation";

describe("RBAC permissions and founder protection", () => {
  it("grants founder full capabilities including user management", () => {
    expect(hasCapability("founder", "manage_users")).toBe(true);
    expect(hasCapability("founder", "manage_registrations")).toBe(true);
    expect(hasCapability("founder", "manage_private_records")).toBe(true);
    expect(hasCapability("founder", "publish_content")).toBe(true);
  });

  it("allows administrator operational access but blocks user/role management", () => {
    expect(hasCapability("administrator", "manage_users")).toBe(false);
    expect(hasCapability("administrator", "manage_registrations")).toBe(true);
    expect(hasCapability("administrator", "manage_private_records")).toBe(true);
    expect(hasCapability("administrator", "publish_content")).toBe(true);
    expect(hasCapability("administrator", "view_audit_logs")).toBe(true);
  });

  it("restricts content editor to drafts and non-private content only", () => {
    expect(hasCapability("content_editor", "edit_content")).toBe(true);
    expect(hasCapability("content_editor", "publish_content")).toBe(false);
    expect(hasCapability("content_editor", "manage_users")).toBe(false);
    expect(hasCapability("content_editor", "manage_registrations")).toBe(false);
    expect(hasCapability("content_editor", "manage_private_records")).toBe(false);
    expect(hasCapability("content_editor", "manage_schools_reports")).toBe(false);
  });

  it("enforces Draft -> Pending Review workflow for content editors", () => {
    expect(canSetContentStatus("content_editor", "draft")).toBe(true);
    expect(canSetContentStatus("content_editor", "pending_review")).toBe(true);
    expect(canSetContentStatus("content_editor", "published")).toBe(false);
    expect(canSetContentStatus("content_editor", "archived")).toBe(false);
    expect(canSetContentStatus("administrator", "published")).toBe(true);
    expect(canSetContentStatus("founder", "archived")).toBe(true);
  });

  it("protects founder accounts from deletion, deactivation, or downgrade", () => {
    expect(
      validateAdminUserChange({
        actorRole: "founder",
        targetCurrentRole: "founder",
        isDelete: true,
      }).allowed
    ).toBe(false);

    expect(
      validateAdminUserChange({
        actorRole: "founder",
        targetCurrentRole: "founder",
        targetNextRole: "administrator",
      }).allowed
    ).toBe(false);

    expect(
      validateAdminUserChange({
        actorRole: "founder",
        targetCurrentRole: "founder",
        targetNextActive: false,
      }).allowed
    ).toBe(false);

    expect(
      validateAdminUserChange({
        actorRole: "administrator",
        targetCurrentRole: "content_editor",
        targetNextActive: false,
      }).allowed
    ).toBe(false);

    expect(
      validateAdminUserChange({
        actorRole: "founder",
        targetCurrentRole: "content_editor",
        targetNextRole: "administrator",
      }).allowed
    ).toBe(true);
  });
});

describe("Public form, certificate, and upload validation", () => {
  it("escapes CSV syntax and neutralizes spreadsheet formulas", () => {
    expect(escapeCsvCell('=HYPERLINK("https://example.org")')).toBe(
      `"'=HYPERLINK(""https://example.org"")"`
    );
    expect(escapeCsvCell("  +SUM(A1:A2)")).toBe("'  +SUM(A1:A2)");
    expect(escapeCsvCell("Mekelle, Tigray")).toBe('"Mekelle, Tigray"');
    expect(escapeCsvCell("Ordinary value")).toBe("Ordinary value");
  });

  it("requires consent and at least one contact method for student registration", () => {
    const missingConsent = eventRegistrationSchema.safeParse({
      eventId: "11111111-1111-4111-8111-111111111111",
      studentFullName: "Student Example",
      gradeLevel: "Grade 10",
      schoolName: "Mekelle High School",
      contactPhone: "+251900000000",
      consentConfirmed: false,
    });
    expect(missingConsent.success).toBe(false);

    const missingContact = eventRegistrationSchema.safeParse({
      eventId: "11111111-1111-4111-8111-111111111111",
      studentFullName: "Student Example",
      gradeLevel: "Grade 10",
      schoolName: "Mekelle High School",
      consentConfirmed: true,
    });
    expect(missingContact.success).toBe(false);

    const valid = eventRegistrationSchema.safeParse({
      eventId: "11111111-1111-4111-8111-111111111111",
      studentFullName: "Student Example",
      gradeLevel: "Grade 10",
      schoolName: "Mekelle High School",
      contactPhone: "+251900000000",
      consentConfirmed: true,
    });
    expect(valid.success).toBe(true);
  });

  it("normalizes registration dedupe keys consistently", () => {
    const keyA = buildRegistrationDedupeKey({
      studentFullName: "  Selam   Tesfay ",
      schoolName: "Atse Yohannes  High School",
      contactPhone: "+251 911 223344",
    });
    const keyB = buildRegistrationDedupeKey({
      studentFullName: "selam tesfay",
      schoolName: "atse yohannes high school",
      contactPhone: "+251911223344",
    });
    expect(keyA).toBe(keyB);
  });

  it("validates school recognition entries and contact submissions", () => {
    expect(
      adminRecognitionSchema.safeParse({
        title: "Certificate of Appreciation — Atse Yohannes School",
        issuingSchoolOrOrg: "Atse Yohannes Secondary School",
        recognitionType: "Certificate of Appreciation",
        receivedDate: "2026-12-01",
        description: "Awarded in appreciation of free AI literacy sessions.",
        status: "draft",
      }).success
    ).toBe(true);

    expect(
      adminRecognitionSchema.safeParse({
        title: "Bad",
        issuingSchoolOrOrg: "",
        recognitionType: "InvalidType",
        receivedDate: "",
        description: "",
      }).success
    ).toBe(false);

    expect(
      contactSubmissionSchema.safeParse({
        senderName: "Principal",
        contactInfo: "school@mekelle.edu.et",
        inquiryType: "school-session",
        message: "We would like to host a 90-minute session.",
      }).success
    ).toBe(true);
  });

  it("validates upload MIME types and file size limits", () => {
    expect(
      validateUploadFile({
        fileName: "cert.pdf",
        mimeType: "application/pdf",
        sizeBytes: 1024,
        bucket: "private-records",
      }).ok
    ).toBe(true);

    expect(
      validateUploadFile({
        fileName: "script.exe",
        mimeType: "application/x-msdownload",
        sizeBytes: 1024,
        bucket: "public-media",
      }).ok
    ).toBe(false);

    expect(
      validateUploadFile({
        fileName: "video.mp4",
        mimeType: "video/mp4",
        sizeBytes: 5000,
        bucket: "private-records",
      }).ok
    ).toBe(false);

    expect(
      validateUploadFile({
        fileName: "huge.png",
        mimeType: "image/png",
        sizeBytes: 15 * 1024 * 1024,
        bucket: "public-media",
      }).ok
    ).toBe(false);
  });

  it("rate limits repeated bursts and recovers after window", () => {
    resetRateLimiterForTests();
    const t0 = 1_000_000;
    expect(checkRateLimit({ key: "ip:1", limit: 2, windowMs: 10_000, now: t0 }).allowed).toBe(true);
    expect(checkRateLimit({ key: "ip:1", limit: 2, windowMs: 10_000, now: t0 + 100 }).allowed).toBe(true);
    expect(checkRateLimit({ key: "ip:1", limit: 2, windowMs: 10_000, now: t0 + 200 }).allowed).toBe(false);
    expect(checkRateLimit({ key: "ip:1", limit: 2, windowMs: 10_000, now: t0 + 11_000 }).allowed).toBe(true);
  });
});
