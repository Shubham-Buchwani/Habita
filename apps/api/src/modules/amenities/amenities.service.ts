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

      const isBooked = existingBookings.some(
        (b) => b.slotStart.getTime() === slotStart.getTime(),
      );

      slots.push({
        start: slotStart.toISOString(),
        end: slotEnd.toISOString(),
        startTime: `${slotStart.getUTCHours().toString().padStart(2, '0')}:${slotStart.getUTCMinutes().toString().padStart(2, '0')}`,
        endTime: `${slotEnd.getUTCHours().toString().padStart(2, '0')}:${slotEnd.getUTCMinutes().toString().padStart(2, '0')}`,
        isBooked,
      });

      current = slotEnd;
    }

    return { success: true, data: { amenity, slots } };
  }

  async bookSlot(userId: string, dto: { amenityId: string; slotStart: string; slotEnd: string }) {
    const flatRes = await this.prisma.flatResident.findFirst({
      where: { userId, status: 'approved' },
    });
    if (!flatRes) throw new BadRequestException('You are not linked to any flat');

    // Check for conflict
    const conflict = await this.prisma.amenityBooking.findFirst({
      where: {
        amenityId: dto.amenityId,
        status: { not: 'cancelled' },
        slotStart: new Date(dto.slotStart),
      },
    });
    if (conflict) throw new BadRequestException('This slot is already booked');

    const amenity = await this.prisma.amenity.findUnique({ where: { id: dto.amenityId } });

    const booking = await this.prisma.amenityBooking.create({
      data: {
        amenityId: dto.amenityId,
        flatId: flatRes.flatId,
        userId,
        slotStart: new Date(dto.slotStart),
        slotEnd: new Date(dto.slotEnd),
        status: amenity?.requiresApproval ? 'pending_payment' : 'confirmed',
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
