export interface CustomFieldDefinition {
  id: string;
  label: string;
  type: "text" | "textarea" | "select";
  required?: boolean;
  options?: string[];
}

function asFields(value: unknown): CustomFieldDefinition[] {
  return Array.isArray(value) ? (value as CustomFieldDefinition[]) : [];
}

/** Checks submitted answers against the event's questions and drops unknown keys. */
export function validateCustomAnswers(
  customFields: unknown,
  answers: Record<string, string>
): { ok: true; answers: Record<string, string> } | { ok: false; error: string } {
  const accepted: Record<string, string> = {};
  for (const field of asFields(customFields)) {
    const answer = (Object.hasOwn(answers, field.id) ? answers[field.id] : "").trim();
    if (!answer) {
      if (field.required) return { ok: false, error: `Please answer: ${field.label}` };
      continue;
    }
    if (field.type === "select" && field.options?.length && !field.options.includes(answer)) {
      return { ok: false, error: `Please choose a listed option for: ${field.label}` };
    }
    accepted[field.id] = answer;
  }
  return { ok: true, answers: accepted };
}

/** Pairs stored answers with their question labels, keeping answers to removed questions. */
export function describeCustomAnswers(
  customFields: unknown,
  answers: unknown
): { label: string; answer: string }[] {
  if (!answers || typeof answers !== "object" || Array.isArray(answers)) return [];
  const labels = new Map(asFields(customFields).map((field) => [field.id, field.label]));
  return Object.entries(answers)
    .filter(([, answer]) => String(answer ?? "").trim())
    .map(([id, answer]) => ({ label: labels.get(id) ?? id, answer: String(answer) }));
}
