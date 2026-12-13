import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  const rows = await db.eventRegistration.findMany({
    select: { id: true, fullName: true, email: true, status: true, registrationCode: true },
  });
  console.log(JSON.stringify(rows, null, 2));
}

main().finally(() => db.$disconnect());
