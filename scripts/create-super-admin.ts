/**
 * Controlled bootstrap for the first Super Admin.
 *
 * There is deliberately no public admin sign-up. Run this once on the server:
 *
 *   npm run admin:create -- --email you@example.com --name "Your Name"
 *
 * The password is prompted for (or supplied through SUPER_ADMIN_PASSWORD for
 * automated provisioning). Existing accounts are promoted, not duplicated.
 */
import { PrismaClient } from "@prisma/client";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { hashPassword, passwordProblem } from "../lib/auth/crypto";

const db = new PrismaClient();

function arg(name: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`);
  if (index === -1) return undefined;
  return process.argv[index + 1];
}

async function prompt(question: string, fallback = ""): Promise<string> {
  if (!stdin.isTTY) return fallback;
  const rl = createInterface({ input: stdin, output: stdout });
  try {
    const answer = (await rl.question(question)).trim();
    return answer || fallback;
  } finally {
    rl.close();
  }
}

async function main() {
  const email = (arg("email") || process.env.SUPER_ADMIN_EMAIL || "").trim().toLowerCase();
  const name = (arg("name") || process.env.SUPER_ADMIN_NAME || "Super Admin").trim();
  let password = arg("password") || process.env.SUPER_ADMIN_PASSWORD || "";

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Provide a valid --email (or SUPER_ADMIN_EMAIL).");
  }
  if (!name) throw new Error("Provide a name with --name.");

  if (!password) {
    password = await prompt("Password (min 12 chars, letter and number): ");
  }
  const problem = passwordProblem(password);
  if (problem) throw new Error(problem);

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    await db.user.update({
      where: { email },
      data: {
        name,
        role: "SUPER_ADMIN",
        isActive: true,
        passwordHash: hashPassword(password),
      },
    });
    await db.session.deleteMany({ where: { userId: existing.id } });
    console.log(`✓ Existing account ${email} promoted to SUPER_ADMIN and password reset.`);
  } else {
    await db.user.create({
      data: {
        email,
        name,
        role: "SUPER_ADMIN",
        isActive: true,
        passwordHash: hashPassword(password),
      },
    });
    console.log(`✓ Super Admin created: ${email}`);
  }

  console.log("→ Sign in at /admin/login. Never commit credentials to the repository.");
}

main()
  .catch((error) => {
    console.error(`✗ ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
