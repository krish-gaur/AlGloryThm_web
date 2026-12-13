export type AdminState = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string>;
};

export const initialAdminState: AdminState = { ok: false, message: "" };

export function fail(message: string, fieldErrors?: Record<string, string>): AdminState {
  return { ok: false, message, fieldErrors };
}

export function success(message: string): AdminState {
  return { ok: true, message };
}

export function zodFields(error: {
  issues: { path: (string | number)[]; message: string }[];
}): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return fieldErrors;
}

export function isRedirectError(error: unknown): boolean {
  return Boolean(
    error &&
      typeof error === "object" &&
      "digest" in error &&
      String((error as { digest?: string }).digest).startsWith("NEXT_REDIRECT"),
  );
}

export function friendlyError(error: unknown, fallback: string): AdminState {
  if (error instanceof Error && error.name === "AuthorizationError") {
    return fail(error.message);
  }
  const message = error instanceof Error ? error.message : "";
  if (message.includes("Unique constraint")) {
    return fail("A record with these unique values already exists.");
  }
  if (message.includes("Foreign key constraint")) {
    return fail("This record is still referenced elsewhere and cannot be changed that way.");
  }
  console.error("[admin] action failed", error);
  return fail(fallback);
}
