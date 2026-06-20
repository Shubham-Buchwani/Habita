import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Cleaning up old data...');
  await prisma.payment.deleteMany();
  await prisma.committeeMember.deleteMany();
  await prisma.complaint.deleteMany();
  await prisma.flatResident.deleteMany();
  await prisma.flat.deleteMany();
  await prisma.block.deleteMany();
  await prisma.notice.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.user.deleteMany();
  await prisma.society.deleteMany();

  console.log('Seeding database...');

  // 1. Create a Society
  const society = await prisma.society.create({
    data: {
      name: 'Emerald Heights',
      city: 'Mumbai',
      subscriptionPlan: 'pro',
    },
  });
  console.log(`Created Society: ${society.name}`);

  // 2. Create a Block
  const block = await prisma.block.create({
    data: {
      societyId: society.id,
      name: 'Tower A',
      floorCount: 20,
    },
  });

  // 3. Create a Flat
  const flat = await prisma.flat.create({
    data: {
      societyId: society.id,
      blockId: block.id,
      flatNumber: 'A-101',
      flatType: '3BHK',
      ownershipStatus: 'owner_occupied',
    },
  });

  // 4. Create a User
  const user = await prisma.user.create({
    data: {
      phoneNumber: '+919876543210',
      name: 'Rahul Sharma',
      email: 'rahul.sharma@example.com',
      languagePreference: 'en',
    },
  });

  // 5. Link User to Flat
  await prisma.flatResident.create({
    data: {
      societyId: society.id,
      flatId: flat.id,
      userId: user.id,
      relationshipType: 'owner',
      status: 'approved',
      isPrimaryContact: true,
    },
  });

  // 5.5 Give User Admin Access
  await prisma.committeeMember.create({
    data: {
      societyId: society.id,
      userId: user.id,
      roleTitle: 'President',
      permissions: { "can_manage_billing": true, "can_manage_users": true },
    }
  });

  console.log(`Created Resident & Admin: ${user.name} in Flat ${flat.flatNumber}`);

  // 5.8 Create Billing Config
  await prisma.billingConfig.create({
    data: {
      societyId: society.id,
      billingModel: 'flat_rate',
      rateTable: { default: 2500, '3BHK': 3500 },
      dueDay: 10,
      gracePeriodDays: 5,
      lateFeeType: 'fixed',
      lateFeeValue: 500,
      autoReminderDays: [5, 2, 0, -2],
    }
  });

  // 6. Create some Mock Invoices
  await prisma.invoice.create({
    data: {
      societyId: society.id,
      flatId: flat.id,
      billingPeriod: '2026-06',
      amountDue: 2500,
      totalDue: 2500,
      dueDate: new Date('2026-06-15T00:00:00Z'),
      status: 'pending',
    },
  });

  // 7. Seed Community Posts
  const communityPosts = [
    {
      societyId: society.id,
      authorId: user.id,
      content: 'Does anyone have a good contact for a washing machine repair technician? Ours just broke down and we need it fixed urgently.',
      category: 'recommendation',
    },
    {
      societyId: society.id,
      authorId: user.id,
      content: 'Selling my kids bicycle. Excellent condition, barely used. Ping me if interested! Price: ₹2000.',
      category: 'marketplace',
    },
  ];

  for (const post of communityPosts) {
    await prisma.communityPost.create({
      data: post,
    });
  }
  console.log(`Created ${communityPosts.length} community posts.`);

  console.log('Database seeded successfully!');
}

main();
