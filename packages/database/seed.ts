import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Cleaning up old data...');
  await prisma.staffAttendance.deleteMany();
  await prisma.amenityBooking.deleteMany();
  await prisma.eventRsvp.deleteMany();
  await prisma.event.deleteMany();
  await prisma.postComment.deleteMany();
  await prisma.communityPost.deleteMany();
  await prisma.visitorPass.deleteMany();
  await prisma.noticeDeliveryLog.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.committeeMember.deleteMany();
  await prisma.complaintUpdate.deleteMany();
  await prisma.complaint.deleteMany();
  await prisma.flatResident.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.flat.deleteMany();
  await prisma.block.deleteMany();
  await prisma.notice.deleteMany();
  await prisma.amenity.deleteMany();
  await prisma.staff.deleteMany();
  await prisma.vendor.deleteMany();
  await prisma.billingConfig.deleteMany();
  await prisma.user.deleteMany();
  await prisma.society.deleteMany();

  console.log('Seeding database...');

  // ── 1. SOCIETY ──────────────────────────────
  const society = await prisma.society.create({
    data: {
      name: 'Emerald Heights',
      address: '42, Bandra West',
      city: 'Mumbai',
      totalFlats: 120,
      subscriptionPlan: 'pro',
    },
  });
  console.log(`✅ Society: ${society.name}`);

  // ── 2. BLOCKS ───────────────────────────────
  const towerA = await prisma.block.create({
    data: { societyId: society.id, name: 'Tower A', floorCount: 20 },
  });
  const towerB = await prisma.block.create({
    data: { societyId: society.id, name: 'Tower B', floorCount: 15 },
  });
  const towerC = await prisma.block.create({
    data: { societyId: society.id, name: 'Tower C', floorCount: 10 },
  });
  console.log('✅ 3 Blocks created');

  // ── 3. FLATS ────────────────────────────────
  const flats: any[] = [];
  const flatConfigs = [
    { block: towerA, number: 'A-101', type: '3BHK', status: 'owner_occupied' },
    { block: towerA, number: 'A-102', type: '2BHK', status: 'rented' },
    { block: towerA, number: 'A-201', type: '3BHK', status: 'owner_occupied' },
    { block: towerA, number: 'A-202', type: '2BHK', status: 'vacant' },
    { block: towerA, number: 'A-301', type: '4BHK', status: 'owner_occupied' },
    { block: towerB, number: 'B-101', type: '2BHK', status: 'rented' },
    { block: towerB, number: 'B-102', type: '3BHK', status: 'owner_occupied' },
    { block: towerB, number: 'B-201', type: '2BHK', status: 'owner_occupied' },
    { block: towerC, number: 'C-101', type: '1BHK', status: 'rented' },
    { block: towerC, number: 'C-102', type: '2BHK', status: 'owner_occupied' },
  ];

  for (const fc of flatConfigs) {
    const flat = await prisma.flat.create({
      data: {
        societyId: society.id,
        blockId: fc.block.id,
        flatNumber: fc.number,
        flatType: fc.type,
        ownershipStatus: fc.status,
      },
    });
    flats.push(flat);
  }
  console.log(`✅ ${flats.length} Flats created`);

  // ── 4. USERS ────────────────────────────────
  const rahul = await prisma.user.create({
    data: {
      phoneNumber: '+919876543210',
      name: 'Rahul Sharma',
      email: 'rahul.sharma@example.com',
      languagePreference: 'en',
    },
  });
  const priya = await prisma.user.create({
    data: {
      phoneNumber: '+919876543211',
      name: 'Priya Patel',
      email: 'priya.patel@example.com',
    },
  });
  const amit = await prisma.user.create({
    data: {
      phoneNumber: '+919876543212',
      name: 'Amit Mehta',
      email: 'amit.mehta@example.com',
    },
  });
  const sneha = await prisma.user.create({
    data: {
      phoneNumber: '+919876543213',
      name: 'Sneha Reddy',
    },
  });
  console.log('✅ 4 Users created');

  // ── 5. FLAT RESIDENCIES ─────────────────────
  await prisma.flatResident.create({
    data: {
      societyId: society.id,
      flatId: flats[0].id, // A-101
      userId: rahul.id,
      relationshipType: 'owner',
      status: 'approved',
      isPrimaryContact: true,
    },
  });
  await prisma.flatResident.create({
    data: {
      societyId: society.id,
      flatId: flats[1].id, // A-102
      userId: priya.id,
      relationshipType: 'tenant',
      status: 'approved',
      isPrimaryContact: true,
    },
  });
  await prisma.flatResident.create({
    data: {
      societyId: society.id,
      flatId: flats[5].id, // B-101
      userId: amit.id,
      relationshipType: 'tenant',
      status: 'approved',
      isPrimaryContact: true,
    },
  });
  await prisma.flatResident.create({
    data: {
      societyId: society.id,
      flatId: flats[6].id, // B-102
      userId: sneha.id,
      relationshipType: 'owner',
      status: 'approved',
      isPrimaryContact: true,
    },
  });
  console.log('✅ 4 Flat residencies linked');

  // ── 6. COMMITTEE MEMBER ─────────────────────
  await prisma.committeeMember.create({
    data: {
      societyId: society.id,
      userId: rahul.id,
      roleTitle: 'President',
      permissions: { can_manage_billing: true, can_manage_users: true, can_manage_complaints: true },
    },
  });
  await prisma.committeeMember.create({
    data: {
      societyId: society.id,
      userId: priya.id,
      roleTitle: 'Secretary',
      permissions: { can_manage_notices: true, can_manage_users: true },
    },
  });
  console.log('✅ Committee members assigned');

  // ── 7. BILLING CONFIG ───────────────────────
  await prisma.billingConfig.create({
    data: {
      societyId: society.id,
      billingModel: 'per_flat_type',
      rateTable: { '1BHK': 1500, '2BHK': 2500, '3BHK': 3500, '4BHK': 5000 },
      dueDay: 10,
      gracePeriodDays: 5,
      lateFeeType: 'fixed',
      lateFeeValue: 500,
      autoReminderDays: [5, 2, 0, -2],
    },
  });

  // ── 8. INVOICES ─────────────────────────────
  const invoicePending = await prisma.invoice.create({
    data: {
      societyId: society.id,
      flatId: flats[0].id,
      billingPeriod: '2026-06',
      amountDue: 3500,
      totalDue: 3500,
      dueDate: new Date('2026-06-15T00:00:00Z'),
      status: 'pending',
    },
  });
  const invoiceOverdue = await prisma.invoice.create({
    data: {
      societyId: society.id,
      flatId: flats[0].id,
      billingPeriod: '2026-05',
      amountDue: 3500,
      lateFeeApplied: 500,
      totalDue: 4000,
      dueDate: new Date('2026-05-15T00:00:00Z'),
      status: 'overdue',
    },
  });
  const invoicePaid = await prisma.invoice.create({
    data: {
      societyId: society.id,
      flatId: flats[0].id,
      billingPeriod: '2026-04',
      amountDue: 3500,
      totalDue: 3500,
      dueDate: new Date('2026-04-15T00:00:00Z'),
      status: 'paid',
    },
  });

  // Payment for the paid invoice
  await prisma.payment.create({
    data: {
      invoiceId: invoicePaid.id,
      societyId: society.id,
      flatId: flats[0].id,
      amountPaid: 3500,
      paymentMethod: 'upi',
      status: 'captured',
      paymentType: 'online',
      idempotencyKey: `pay-${invoicePaid.id}-${Date.now()}`,
      paidAt: new Date('2026-04-10T10:30:00Z'),
    },
  });

  // Invoices for other flats
  await prisma.invoice.create({
    data: {
      societyId: society.id,
      flatId: flats[1].id,
      billingPeriod: '2026-06',
      amountDue: 2500,
      totalDue: 2500,
      dueDate: new Date('2026-06-15T00:00:00Z'),
      status: 'pending',
    },
  });
  console.log('✅ Invoices & payments created');

  // ── 9. VENDORS ──────────────────────────────
  const vendorPlumber = await prisma.vendor.create({
    data: {
      societyId: society.id,
      name: 'QuickFix Plumbing',
      category: 'plumbing',
      phoneNumber: '+919999000001',
      avgRating: 4.5,
    },
  });
  const vendorElectric = await prisma.vendor.create({
    data: {
      societyId: society.id,
      name: 'Bright Spark Electricals',
      category: 'electrical',
      phoneNumber: '+919999000002',
      avgRating: 4.2,
    },
  });
  const vendorHousekeeping = await prisma.vendor.create({
    data: {
      societyId: society.id,
      name: 'CleanPro Services',
      category: 'housekeeping',
      phoneNumber: '+919999000003',
      avgRating: 4.0,
    },
  });
  const vendorLift = await prisma.vendor.create({
    data: {
      societyId: society.id,
      name: 'ElevatorTech Solutions',
      category: 'lift',
      phoneNumber: '+919999000004',
      avgRating: 4.7,
    },
  });
  console.log('✅ 4 Vendors created');

  // ── 10. STAFF ───────────────────────────────
  const staffGuard = await prisma.staff.create({
    data: {
      societyId: society.id,
      name: 'Raju Singh',
      role: 'security_guard',
      phoneNumber: '+919888000001',
      shift: 'morning',
      salary: 15000,
    },
  });
  const staffGuardNight = await prisma.staff.create({
    data: {
      societyId: society.id,
      name: 'Bahadur Thapa',
      role: 'security_guard',
      phoneNumber: '+919888000002',
      shift: 'night',
      salary: 15000,
    },
  });
  const staffHousekeeper = await prisma.staff.create({
    data: {
      societyId: society.id,
      name: 'Lakshmi Devi',
      role: 'housekeeping',
      phoneNumber: '+919888000003',
      shift: 'morning',
      salary: 12000,
    },
  });
  const staffMaintenance = await prisma.staff.create({
    data: {
      societyId: society.id,
      name: 'Suresh Kumar',
      role: 'maintenance',
      phoneNumber: '+919888000004',
      shift: 'morning',
      salary: 18000,
    },
  });
  const staffMaid = await prisma.staff.create({
    data: {
      societyId: society.id,
      name: 'Kamla Bai',
      role: 'maid',
      phoneNumber: '+919888000005',
      shift: 'morning',
      salary: 8000,
    },
  });
  const staffCook = await prisma.staff.create({
    data: {
      societyId: society.id,
      name: 'Ramesh Yadav',
      role: 'cook',
      phoneNumber: '+919888000006',
      shift: 'morning',
      salary: 12000,
    },
  });
  console.log('✅ 6 Staff members created');

  // Staff Attendance (last 7 days for guard)
  const today = new Date();
  for (let i = 1; i <= 7; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    await prisma.staffAttendance.create({
      data: {
        staffId: staffGuard.id,
        societyId: society.id,
        date: d,
        status: i === 3 ? 'absent' : 'present',
        inTime: i === 3 ? null : '06:00',
        outTime: i === 3 ? null : '14:00',
      },
    });
    await prisma.staffAttendance.create({
      data: {
        staffId: staffMaid.id,
        societyId: society.id,
        date: d,
        status: i === 5 ? 'half_day' : 'present',
        inTime: '08:00',
        outTime: i === 5 ? '12:00' : '16:00',
      },
    });
  }
  console.log('✅ Staff attendance seeded (7 days)');

  // ── 11. COMPLAINTS ──────────────────────────
  const complaint1 = await prisma.complaint.create({
    data: {
      societyId: society.id,
      flatId: flats[0].id,
      raisedBy: rahul.id,
      ticketNumber: 'EMH-2026-00001',
      category: 'plumbing',
      description: 'Kitchen sink is leaking badly. Water pooling under the cabinet.',
      urgency: 'high',
      status: 'in_progress',
      assignedToVendorId: vendorPlumber.id,
      assignedAt: new Date('2026-06-19T10:00:00Z'),
      eta: new Date('2026-06-20T14:00:00Z'),
      createdAt: new Date('2026-06-19T08:30:00Z'),
    },
  });
  await prisma.complaintUpdate.createMany({
    data: [
      {
        complaintId: complaint1.id,
        updatedBy: rahul.id,
        oldStatus: null,
        newStatus: 'submitted',
        note: 'Complaint registered via app',
        createdAt: new Date('2026-06-19T08:30:00Z'),
      },
      {
        complaintId: complaint1.id,
        updatedBy: rahul.id,
        oldStatus: 'submitted',
        newStatus: 'assigned',
        note: 'Assigned to QuickFix Plumbing',
        createdAt: new Date('2026-06-19T10:00:00Z'),
      },
      {
        complaintId: complaint1.id,
        updatedBy: rahul.id,
        oldStatus: 'assigned',
        newStatus: 'in_progress',
        note: 'Vendor has started work on site',
        createdAt: new Date('2026-06-19T14:30:00Z'),
      },
    ],
  });

  const complaint2 = await prisma.complaint.create({
    data: {
      societyId: society.id,
      flatId: flats[0].id,
      raisedBy: rahul.id,
      ticketNumber: 'EMH-2026-00002',
      category: 'electrical',
      description: 'Lobby lights on 3rd floor not working since yesterday.',
      urgency: 'medium',
      status: 'resolved',
      assignedToVendorId: vendorElectric.id,
      assignedAt: new Date('2026-06-15T09:00:00Z'),
      eta: new Date('2026-06-17T09:00:00Z'),
      resolvedAt: new Date('2026-06-16T16:00:00Z'),
      residentRating: 5,
      residentFeedback: 'Great work! Fixed quickly.',
      createdAt: new Date('2026-06-15T07:00:00Z'),
    },
  });

  const complaint3 = await prisma.complaint.create({
    data: {
      societyId: society.id,
      flatId: flats[1].id,
      raisedBy: priya.id,
      ticketNumber: 'EMH-2026-00003',
      category: 'lift',
      description: 'Tower A lift making grinding noise. Feels unsafe.',
      urgency: 'critical',
      status: 'assigned',
      assignedToVendorId: vendorLift.id,
      assignedAt: new Date('2026-06-20T11:00:00Z'),
      eta: new Date('2026-06-20T15:00:00Z'),
      createdAt: new Date('2026-06-20T10:00:00Z'),
    },
  });

  const complaint4 = await prisma.complaint.create({
    data: {
      societyId: society.id,
      flatId: flats[5].id,
      raisedBy: amit.id,
      ticketNumber: 'EMH-2026-00004',
      category: 'housekeeping',
      description: 'Staircase between 2nd and 3rd floor needs cleaning.',
      urgency: 'low',
      status: 'submitted',
      createdAt: new Date('2026-06-20T15:00:00Z'),
    },
  });
  console.log('✅ 4 Complaints created with updates');

  // ── 12. NOTICES ─────────────────────────────
  await prisma.notice.createMany({
    data: [
      {
        societyId: society.id,
        title: 'Water Supply Disruption — June 22',
        content: 'Dear Residents,\n\nPlease be informed that the municipal water supply will be disrupted on June 22, 2026 from 10:00 AM to 4:00 PM due to maintenance work on the main pipeline.\n\nWe request all residents to store sufficient water for the day. Underground tank water will be available through overhead tanks.\n\nFor any emergency, please contact the maintenance office.\n\nRegards,\nEmerald Heights Management',
        category: 'urgent',
        audienceType: 'all',
        channels: ['app', 'push'],
        requiresAck: true,
        createdBy: rahul.id,
        sentAt: new Date('2026-06-20T09:00:00Z'),
      },
      {
        societyId: society.id,
        title: 'Annual General Meeting',
        content: 'The Annual General Meeting of Emerald Heights Society will be held on July 5, 2026 at 6:00 PM in the Clubhouse.\n\nAgenda:\n1. Approval of last year\'s accounts\n2. Election of new committee members\n3. Discussion on proposed amenity upgrades\n4. Any other matters\n\nAll flat owners are requested to attend. Proxy forms are available at the office.',
        category: 'event',
        audienceType: 'all',
        channels: ['app', 'whatsapp', 'push'],
        requiresAck: true,
        createdBy: rahul.id,
        sentAt: new Date('2026-06-18T10:00:00Z'),
      },
      {
        societyId: society.id,
        title: 'New Parking Rules Effective July 1',
        content: 'As discussed in the last committee meeting, the following parking rules will be effective from July 1:\n\n• Each flat is allotted one covered parking and one open parking\n• Visitor parking is limited to 4 hours\n• Two-wheelers must be parked in designated areas only\n• No parking in fire lanes — violators will be fined ₹500\n\nPlease ensure compliance.',
        category: 'general',
        audienceType: 'all',
        channels: ['app'],
        requiresAck: false,
        createdBy: priya.id,
        sentAt: new Date('2026-06-17T14:00:00Z'),
      },
      {
        societyId: society.id,
        title: 'Swimming Pool Maintenance — June 25-26',
        content: 'The swimming pool will be closed for scheduled maintenance and deep cleaning on June 25-26.\n\nPool will reopen on June 27 at 6:00 AM.\n\nApologies for the inconvenience.',
        category: 'maintenance',
        audienceType: 'all',
        channels: ['app'],
        requiresAck: false,
        createdBy: rahul.id,
        sentAt: new Date('2026-06-19T08:00:00Z'),
      },
      {
        societyId: society.id,
        title: 'Yoga & Fitness Camp — Every Saturday',
        content: 'Join us for a community yoga and fitness camp every Saturday from 6:30 AM to 7:30 AM at the Garden area.\n\n• Professional instructor\n• Open to all age groups\n• Bring your own yoga mat\n• No registration required\n\nLet\'s build a healthier community together! 🧘',
        category: 'event',
        audienceType: 'all',
        channels: ['app'],
        requiresAck: false,
        createdBy: sneha.id,
        sentAt: new Date('2026-06-16T09:00:00Z'),
      },
    ],
  });
  console.log('✅ 5 Notices created');

  // ── 13. AMENITIES ───────────────────────────
  const pool = await prisma.amenity.create({
    data: {
      societyId: society.id,
      name: 'Swimming Pool',
      capacity: 20,
      feePerSlot: 0,
      slotDurationMins: 60,
      availableFrom: '06:00',
      availableUntil: '22:00',
      requiresApproval: false,
    },
  });
  const gym = await prisma.amenity.create({
    data: {
      societyId: society.id,
      name: 'Gymnasium',
      capacity: 15,
      feePerSlot: 0,
      slotDurationMins: 60,
      availableFrom: '05:00',
      availableUntil: '23:00',
      requiresApproval: false,
    },
  });
  const clubhouse = await prisma.amenity.create({
    data: {
      societyId: society.id,
      name: 'Clubhouse',
      capacity: 50,
      feePerSlot: 2000,
      slotDurationMins: 120,
      availableFrom: '09:00',
      availableUntil: '22:00',
      requiresApproval: true,
    },
  });
  const badminton = await prisma.amenity.create({
    data: {
      societyId: society.id,
      name: 'Badminton Court',
      capacity: 4,
      feePerSlot: 200,
      slotDurationMins: 60,
      availableFrom: '06:00',
      availableUntil: '21:00',
      requiresApproval: false,
    },
  });
  const partyHall = await prisma.amenity.create({
    data: {
      societyId: society.id,
      name: 'Party Hall',
      capacity: 100,
      feePerSlot: 5000,
      slotDurationMins: 240,
      availableFrom: '10:00',
      availableUntil: '22:00',
      requiresApproval: true,
    },
  });
  console.log('✅ 5 Amenities created');

  // Sample amenity bookings
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(18, 0, 0, 0);
  const tomorrowEnd = new Date(tomorrow);
  tomorrowEnd.setHours(19, 0, 0, 0);

  await prisma.amenityBooking.create({
    data: {
      amenityId: badminton.id,
      flatId: flats[0].id,
      userId: rahul.id,
      slotStart: tomorrow,
      slotEnd: tomorrowEnd,
      status: 'confirmed',
    },
  });
  console.log('✅ Sample amenity booking created');

  // ── 14. VISITOR PASSES ──────────────────────
  const visitorTomorrow = new Date();
  visitorTomorrow.setDate(visitorTomorrow.getDate() + 1);
  visitorTomorrow.setHours(10, 0, 0, 0);
  const visitorTomorrowEnd = new Date(visitorTomorrow);
  visitorTomorrowEnd.setHours(12, 0, 0, 0);

  await prisma.visitorPass.create({
    data: {
      societyId: society.id,
      flatId: flats[0].id,
      approvedBy: rahul.id,
      visitorName: 'Amazon Delivery',
      purpose: 'delivery',
      entryCode: '482917',
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 24 * 60 * 60 * 1000),
      status: 'active',
    },
  });
  await prisma.visitorPass.create({
    data: {
      societyId: society.id,
      flatId: flats[0].id,
      approvedBy: rahul.id,
      visitorName: 'Vikram Uncle',
      visitorPhone: '+919876000099',
      purpose: 'guest',
      entryCode: '319527',
      validFrom: visitorTomorrow,
      validUntil: visitorTomorrowEnd,
      status: 'active',
    },
  });
  await prisma.visitorPass.create({
    data: {
      societyId: society.id,
      flatId: flats[0].id,
      approvedBy: rahul.id,
      visitorName: 'Kamla Bai',
      purpose: 'service',
      entryCode: '773201',
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      status: 'active',
      isRecurring: true,
      recurringSchedule: { days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'], time: '08:00-12:00' },
    },
  });
  await prisma.visitorPass.create({
    data: {
      societyId: society.id,
      flatId: flats[0].id,
      approvedBy: rahul.id,
      visitorName: 'Plumber - QuickFix',
      purpose: 'service',
      entryCode: '550123',
      validFrom: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      validUntil: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      status: 'used',
      entryAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000),
      exitAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 5 * 60 * 60 * 1000),
    },
  });
  console.log('✅ 4 Visitor passes created');

  // ── 15. COMMUNITY POSTS ─────────────────────
  const post1 = await prisma.communityPost.create({
    data: {
      societyId: society.id,
      authorId: rahul.id,
      content: 'Does anyone have a good contact for a washing machine repair technician? Ours just broke down and we need it fixed urgently. Thanks in advance!',
      category: 'recommendation',
      likesCount: 8,
    },
  });
  await prisma.postComment.create({
    data: {
      postId: post1.id,
      authorId: priya.id,
      content: 'Try calling Mr. Suresh at 9820012345. He fixed ours last month. Very reasonable and quick service!',
    },
  });
  await prisma.postComment.create({
    data: {
      postId: post1.id,
      authorId: amit.id,
      content: '+1 for Mr. Suresh. He\'s very professional.',
    },
  });

  await prisma.communityPost.create({
    data: {
      societyId: society.id,
      authorId: priya.id,
      content: 'Selling my kids bicycle 🚲 — Hero Blast, excellent condition, barely used. My son has outgrown it. Perfect for ages 6-10. Price: ₹2,000 (negotiable). DM me if interested!',
      category: 'marketplace',
      likesCount: 3,
    },
  });

  await prisma.communityPost.create({
    data: {
      societyId: society.id,
      authorId: sneha.id,
      content: '🎉 Big shoutout to the Emerald Heights maintenance team for fixing the garden lights so quickly! The evening walks are so much more pleasant now. Thank you! 💚',
      category: 'general',
      likesCount: 24,
    },
  });

  await prisma.communityPost.create({
    data: {
      societyId: society.id,
      authorId: amit.id,
      content: '⚠️ Found a stray dog near the Tower B entrance. It seems friendly but scared. If anyone is interested in adopting or knows a shelter, please reach out. I\'ve left some food and water for now.',
      category: 'alert',
      likesCount: 15,
    },
  });

  await prisma.communityPost.create({
    data: {
      societyId: society.id,
      authorId: rahul.id,
      content: 'Starting a weekend cricket group! 🏏 Looking for players for Saturday morning matches at the society ground (7-9 AM). All skill levels welcome. Drop a comment if you\'re in!',
      category: 'general',
      likesCount: 31,
    },
  });
  console.log('✅ 5 Community posts with comments created');

  // ── 16. EVENTS ──────────────────────────────
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);
  nextWeek.setHours(18, 0, 0, 0);
  const nextWeekEnd = new Date(nextWeek);
  nextWeekEnd.setHours(21, 0, 0, 0);

  await prisma.event.create({
    data: {
      societyId: society.id,
      title: 'Summer Festival 2026',
      description: 'Annual summer festival with food stalls, games, music, and fun for the whole family!',
      startTime: nextWeek,
      endTime: nextWeekEnd,
      location: 'Clubhouse & Garden Area',
      maxAttendees: 200,
      createdBy: rahul.id,
    },
  });
  console.log('✅ Event created');

  console.log('\n🎉 Database seeded successfully!');
  console.log(`\n📱 Dev login: +919876543210 / OTP: 123456`);
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
