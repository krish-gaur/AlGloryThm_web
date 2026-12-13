/**
 * Shared, serialisable form state.
 *
 * Server action modules ("use server") may only export async functions, so the
 * state types and initial values used by `useActionState` live here instead.
 */

export type AuthState = { status: "idle" | "error" | "success"; message: string };
export const initialAuthState: AuthState = { status: "idle", message: "" };

export type PublicFormState = {
  status: "idle" | "error" | "success";
  message: string;
  fieldErrors?: Record<string, string>;
  code?: string;
};

export const initialPublicState: PublicFormState = { status: "idle", message: "" };
