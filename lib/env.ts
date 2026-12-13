import { z } from "zod";

/**
 * Environment configuration. Validated lazily so that `next build` can run
 * without production secrets present, while runtime paths fail closed with a
 * clear message instead of silently using insecure defaults.
 */
const requiredString = (label: string) =>
  z.string().min(1, `${label} must be configured`);

const schema = z.object({
  DATABASE_URL: requiredString("DATABASE_URL"),
  APP_URL: z.string().url().default("http://localhost:3000"),
  SESSION_SECRET: requiredString("SESSION_SECRET"),
  IP_HASH_SALT: requiredString("IP_HASH_SALT"),
  STORAGE_DRIVER: z.enum(["local", "s3"]).default("local"),
  LOCAL_STORAGE_DIR: z.string().default("./storage/uploads"),
  LOCAL_STORAGE_PUBLIC_PATH: z.string().default("/api/media"),
  S3_ENDPOINT: z.string().optional().default(""),
  S3_REGION: z.string().optional().default(""),
  S3_BUCKET: z.string().optional().default(""),
  S3_ACCESS_KEY_ID: z.string().optional().default(""),
  S3_SECRET_ACCESS_KEY: z.string().optional().default(""),
  S3_PUBLIC_BASE_URL: z.string().optional().default(""),
  RESEND_API_KEY: z.string().optional().default(""),
  EMAIL_FROM: z.string().optional().default(""),
  GOOGLE_CLIENT_ID: z.string().optional().default(""),
  GOOGLE_CLIENT_SECRET: z.string().optional().default(""),
  TRUST_PROXY: z.string().optional().default("0"),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

export type Env = z.infer<typeof schema>;

let cached: Env | null = null;

export function getEnv(): Env {
  if (cached) return cached;
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration → ${details}`);
  }
  if (
    parsed.data.NODE_ENV === "production" &&
    parsed.data.SESSION_SECRET.length < 32
  ) {
    throw new Error("SESSION_SECRET must be at least 32 characters in production");
  }
  cached = parsed.data;
  return cached;
}

export function isGoogleConfigured(): boolean {
  const env = getEnv();
  return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
}

export function isEmailConfigured(): boolean {
  const env = getEnv();
  return Boolean(env.RESEND_API_KEY && env.EMAIL_FROM);
}
