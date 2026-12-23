export type AdminRole = "founder" | "administrator" | "content_editor";

export type ContentStatus = "draft" | "pending_review" | "published" | "archived";
export type EventStatus =
  | "draft"
  | "pending_review"
  | "published"
  | "completed"
  | "cancelled"
  | "archived";

export type AdminCapability =
  | "view_dashboard"
  | "edit_content"
  | "publish_content"
  | "archive_or_delete_content"
  | "manage_registrations"
  | "manage_private_records"
  | "manage_schools_reports"
  | "manage_contact_messages"
  | "view_audit_logs"
  | "manage_users";

const ROLE_CAPABILITIES: Record<AdminRole, Set<AdminCapability>> = {
  founder: new Set<AdminCapability>([
    "view_dashboard",
    "edit_content",
    "publish_content",
    "archive_or_delete_content",
    "manage_registrations",
    "manage_private_records",
    "manage_schools_reports",
    "manage_contact_messages",
    "view_audit_logs",
    "manage_users",
  ]),
  administrator: new Set<AdminCapability>([
    "view_dashboard",
    "edit_content",
    "publish_content",
    "archive_or_delete_content",
    "manage_registrations",
    "manage_private_records",
    "manage_schools_reports",
    "manage_contact_messages",
    "view_audit_logs",
  ]),
  content_editor: new Set<AdminCapability>([
    "view_dashboard",
    "edit_content",
  ]),
};

export function hasCapability(role: AdminRole | null | undefined, capability: AdminCapability): boolean {
  if (!role) return false;
  return ROLE_CAPABILITIES[role]?.has(capability) ?? false;
}

export function canSetContentStatus(
  role: AdminRole,
  nextStatus: ContentStatus | EventStatus
): boolean {
  if (role === "founder" || role === "administrator") {
    return true;
  }
  // Content editors prepare drafts and submit for review; they cannot publish, archive, complete, or cancel.
  return nextStatus === "draft" || nextStatus === "pending_review";
}

/** Editors may only change items that are not yet live or archived. */
export function canEditExistingContent(role: AdminRole, currentStatus: string): boolean {
  return (
    hasCapability(role, "publish_content") ||
    currentStatus === "draft" ||
    currentStatus === "pending_review"
  );
}

export function validateAdminUserChange(params: {
  actorRole: AdminRole;
  targetCurrentRole: AdminRole;
  targetNextRole?: AdminRole;
  targetNextActive?: boolean;
  isDelete?: boolean;
}): { allowed: boolean; reason?: string } {
  const { actorRole, targetCurrentRole, targetNextRole, targetNextActive, isDelete } = params;

  if (actorRole !== "founder") {
    return {
      allowed: false,
      reason: "Only the Founder / Executive Lead can manage admin users and roles.",
    };
  }

  if (targetCurrentRole === "founder") {
    if (isDelete) {
      return {
        allowed: false,
        reason: "Founder role is protected and cannot be deleted.",
      };
    }
    if (targetNextRole && targetNextRole !== "founder") {
      return {
        allowed: false,
        reason: "Founder role is protected and cannot be downgraded.",
      };
    }
    if (targetNextActive === false) {
      return {
        allowed: false,
        reason: "Founder account cannot be deactivated through ordinary admin actions.",
      };
    }
  }

  return { allowed: true };
}

export const ROLE_LABELS: Record<AdminRole, string> = {
  founder: "Founder / Executive Lead",
  administrator: "Administrator",
  content_editor: "Content Editor",
};
