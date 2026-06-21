import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AmenitiesService {
  constructor(private readonly prisma: PrismaService) {}

  async listAmenities(societyId: string) {
    const amenities = await this.prisma.amenity.findMany({
      where: { societyId, isActive: true },
      include: {
        _count: {
          select: { bookings: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    return { success: true, data: amenities };
  }

  async getSlots(amenityId: string, date: string) {
    const amenity = await this.prisma.amenity.findUnique({ where: { id: amenityId } });
    if (!amenity) throw new NotFoundException('Amenity not found');

    // Generate all possible slots for the day
    const [fromH, fromM] = amenity.availableFrom.split(':').map(Number);
    const [untilH, untilM] = amenity.availableUntil.split(':').map(Number);
    const durationMs = amenity.slotDurationMins * 60 * 1000;

    const dayStart = new Date(`${date}T00:00:00Z`);
    const slots: any[] = [];

    let current = new Date(dayStart);
    current.setUTCHours(fromH, fromM, 0, 0);

    const dayEnd = new Date(dayStart);
    dayEnd.setUTCHours(untilH, untilM, 0, 0);

    // Fetch existing bookings for this day
    const existingBookings = await this.prisma.amenityBooking.findMany({
      where: {
        amenityId,
        status: { not: 'cancelled' },
        slotStart: { gte: dayStart, lt: new Date(dayStart.getTime() + 24 * 60 * 60 * 1000) },
      },
    });

    while (current.getTime() + durationMs <= dayEnd.getTime()) {
      const slotStart = new Date(current);
      const slotEnd = new Date(current.getTime() + durationMs);

      const bookingsCount = existingBookings.filter(
        (b) => b.slotStart.getTime() === slotStart.getTime(),
      ).length;

      const isBooked = (amenity.capacity && bookingsCount >= amenity.capacity) ? true : false;

      slots.push({
        start: slotStart.toISOString(),
        end: slotEnd.toISOString(),
        startTime: `${slotStart.getUTCHours().toString().padStart(2, '0')}:${slotStart.getUTCMinutes().toString().padStart(2, '0')}`,
        endTime: `${slotEnd.getUTCHours().toString().padStart(2, '0')}:${slotEnd.getUTCMinutes().toString().padStart(2, '0')}`,
        isBooked,
        availableSlots: Math.max(0, (amenity.capacity || 1) - bookingsCount),
      });

      current = slotEnd;
    }

    return { success: true, data: { amenity, slots } };
  }

  async bookSlot(userId: string, dto: { amenityId: string; slotStart: string; slotEnd: string; addToDues?: boolean }) {
    console.log('bookSlot called with:', { userId, dto });
    const flatRes = await this.prisma.flatResident.findFirst({
      where: { userId, status: 'approved' },
      include: { flat: true }
    });
    if (!flatRes) {
      console.log('Error: no flatRes found for user', userId);
      throw new BadRequestException('You are not linked to any flat');
    }

    const amenity = await this.prisma.amenity.findUnique({ where: { id: dto.amenityId } });
    if (!amenity) throw new NotFoundException('Amenity not found');

    // Check for conflict
    const conflictCount = await this.prisma.amenityBooking.count({
      where: {
        amenityId: dto.amenityId,
        status: { not: 'cancelled' },
        slotStart: new Date(dto.slotStart),
      },
    });

    if (amenity.capacity && conflictCount >= amenity.capacity) {
      console.log('Error: slot is full', conflictCount);
      throw new BadRequestException('This slot is already full');
    }

    // Handle payment logic
    let status = 'confirmed';
    if (amenity.feePerSlot && Number(amenity.feePerSlot) > 0) {
      if (dto.addToDues) {
        // Create an adhoc invoice
        const invoice = await this.prisma.invoice.create({
          data: {
            societyId: amenity.societyId,
            flatId: flatRes.flatId,
            billingPeriod: new Date().toISOString().slice(0, 7), // e.g. 2026-06
            description: `Amenity Booking: ${amenity.name} (${new Date(dto.slotStart).toLocaleString()})`,
            amountDue: amenity.feePerSlot,
            totalDue: amenity.feePerSlot,
            dueDate: new Date(new Date().setDate(new Date().getDate() + 7)), // Due in 7 days
            invoiceType: 'adhoc',
            status: 'pending'
          }
        });
        status = 'confirmed'; // Confirmed because it's added to dues
      } else {
        status = 'pending_payment';
      }
    } else if (amenity.requiresApproval) {
      status = 'pending_payment'; // or pending_approval, but we use pending_payment for now
    }

    const booking = await this.prisma.amenityBooking.create({
      data: {
        amenityId: dto.amenityId,
        flatId: flatRes.flatId,
        userId,
        slotStart: new Date(dto.slotStart),
        slotEnd: new Date(dto.slotEnd),
        status,
      },
      include: { amenity: true },
    });

    return { success: true, data: booking };
  }

  async getMyBookings(userId: string) {
    const bookings = await this.prisma.amenityBooking.findMany({
      where: { userId },
      include: { amenity: true },
      orderBy: { slotStart: 'desc' },
      take: 20,
    });

    return { success: true, data: bookings };
  }

  async cancelBooking(bookingId: string, userId: string) {
    const booking = await this.prisma.amenityBooking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.userId !== userId) throw new BadRequestException('Not your booking');

    const updated = await this.prisma.amenityBooking.update({
      where: { id: bookingId },
      data: { status: 'cancelled' },
    });

    return { success: true, data: updated };
  }
}
