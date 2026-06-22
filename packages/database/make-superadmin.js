// script to promote a user to Superadmin
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const phone = process.argv[2];
  if (!phone) {
    console.error('Usage: node make-superadmin.js <phone_number>');
    console.error('Example: node make-superadmin.js +919876543210');
    process.exit(1);
  }

  const user = await prisma.user.findUnique({ where: { phoneNumber: phone } });
  if (!user) {
    console.error(`User with phone ${phone} not found!`);
    process.exit(1);
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { isSystemAdmin: true }
  });

  console.log(`Successfully promoted ${phone} to Superadmin!`);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
