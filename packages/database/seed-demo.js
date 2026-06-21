const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seed() {
  console.log('Seeding demo data...');
  
  // Find a society
  const society = await prisma.society.findFirst();
  if (!society) {
    console.log('No society found.');
    return;
  }

  // Find a flat and a user for bookings/visitors
  const flat = await prisma.flat.findFirst({ where: { societyId: society.id } });
  const user = await prisma.user.findFirst();

  if (!flat || !user) {
    console.log('Missing flat or user to link data to.');
    return;
  }

  // Add Amenity
  const amenity = await prisma.amenity.create({
    data: {
      societyId: society.id,
      name: 'Clubhouse Swimming Pool',
      capacity: 20,
      slotDurationMins: 60,
      availableFrom: '06:00',
      availableUntil: '22:00'
    }
  });

  // Add Amenity Booking
  const today = new Date();
  today.setHours(10, 0, 0, 0);
  const end = new Date(today);
  end.setHours(11, 0, 0, 0);

  await prisma.amenityBooking.create({
    data: {
      amenityId: amenity.id,
      flatId: flat.id,
      userId: user.id,
      slotStart: today,
      slotEnd: end,
      status: 'confirmed'
    }
  });

  // Add Staff
  const staff1 = await prisma.staff.create({
    data: {
      societyId: society.id,
      name: 'Ramesh Singh',
      role: 'security_guard',
      shift: 'morning',
      isActive: true
    }
  });

  const staff2 = await prisma.staff.create({
    data: {
      societyId: society.id,
      name: 'Sunita Devi',
      role: 'housekeeping',
      shift: 'morning',
      isActive: true
    }
  });

  // Add Staff Attendance
  await prisma.staffAttendance.create({
    data: {
      staffId: staff1.id,
      societyId: society.id,
      date: new Date(),
      status: 'present',
      inTime: '08:00'
    }
  });

  await prisma.staffAttendance.create({
    data: {
      staffId: staff2.id,
      societyId: society.id,
      date: new Date(),
      status: 'present',
      inTime: '08:30'
    }
  });

  // Add Visitor
  await prisma.visitorPass.create({
    data: {
      societyId: society.id,
      flatId: flat.id,
      approvedBy: user.id,
      visitorName: 'Amazon Delivery',
      purpose: 'delivery',
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 3600000),
      entryAt: new Date(),
      status: 'active'
    }
  });

  console.log('Successfully seeded demo data for Staff, Visitors, and Amenities!');
  process.exit(0);
}

seed().catch(console.error);
