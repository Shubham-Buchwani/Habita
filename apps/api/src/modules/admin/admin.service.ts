import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService
  ) {}

  async getMetrics(context: { societyId: string }) {
    const society = await this.prisma.society.findUnique({
      where: { id: context.societyId },
      select: { name: true }
    });

    // Total pending dues
    const pendingInvoices = await this.prisma.invoice.aggregate({
      where: { societyId: context.societyId, status: 'pending' },
      _sum: { totalDue: true }
    });

    const openComplaintsCount = await this.prisma.complaint.count({
      where: { societyId: context.societyId, status: { notIn: ['resolved', 'closed'] } }
    });

    const activeNoticesCount = await this.prisma.notice.count({
      where: { societyId: context.societyId }
    });

    return {
      success: true,
      data: {
        societyName: society?.name || 'Your Society',
        totalDues: pendingInvoices._sum.totalDue || 0,
        openComplaints: openComplaintsCount,
        activeNotices: activeNoticesCount
      }
    };
  }

  async getComplaints(context: { societyId: string }) {
    const complaints = await this.prisma.complaint.findMany({
      where: { societyId: context.societyId },
      include: {
        flat: {
          select: { flatNumber: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    
    // Map to the format the frontend expects temporarily, or adjust frontend.
    // Frontend expects: id, category, description, status, urgency, date
    const mapped = complaints.map((c: any) => ({
      id: c.ticketNumber,
      category: c.category,
      description: c.description,
      status: c.status,
      urgency: c.urgency,
      date: c.createdAt.toISOString().split('T')[0]
    }));

    return { success: true, data: mapped };
  }

  async getNotices(context: { societyId: string }) {
    const notices = await this.prisma.notice.findMany({
      where: { societyId: context.societyId },
      orderBy: { createdAt: 'desc' }
    });

    const mapped = notices.map((n: any) => ({
      id: n.id,
      title: n.title,
      type: n.category,
      date: n.createdAt.toISOString().split('T')[0]
    }));

    return { success: true, data: mapped };
  }

  async createNotice(context: { societyId: string }, data: { title: string; type: string; content: string; createdBy: string }) {
    const notice = await this.prisma.notice.create({
      data: {
        societyId: context.societyId,
        title: data.title,
        category: data.type,
        content: data.content,
        audienceType: 'all',
        createdBy: data.createdBy,
      }
    });

    try {
      const residents = await this.prisma.flatResident.findMany({
        where: { societyId: context.societyId, status: 'approved' },
        include: { user: { select: { fcmToken: true } } }
      });
      const tokens = Array.from(new Set(residents.map(r => r.user?.fcmToken).filter(Boolean))) as string[];
      if (tokens.length > 0) {
        this.notificationsService.sendPushNotification(
          tokens,
          `New Notice: ${data.title}`,
          data.content,
          { route: '/(resident)/(tabs)/notices', noticeId: notice.id }
        ).catch(e => console.error('Failed to send notice push', e));
      }
    } catch (error) {
      console.error('Error fetching push tokens for notice:', error);
    }

    return { success: true, data: notice };
  }

  async getPendingApprovals(context: { societyId: string }) {
    const residents = await this.prisma.flatResident.findMany({
      where: { societyId: context.societyId, status: 'pending' },
      include: {
        user: { select: { name: true, phoneNumber: true } },
        flat: { select: { flatNumber: true } }
      },
      orderBy: { moveInDate: 'desc' }
    });

    const mapped = residents.map((r: any) => ({
      id: r.id,
      name: r.user.name || 'Unknown',
      phone: r.user.phoneNumber,
      flat: r.flat.flatNumber,
      relationship: r.relationshipType,
      date: r.moveInDate ? r.moveInDate.toISOString().split('T')[0] : 'N/A'
    }));

    return { success: true, data: mapped };
  }

  async approveResident(context: { societyId: string }, id: string, adminUserId: string) {
    // Ensure the resident belongs to the same society
    const resident = await this.prisma.flatResident.findFirst({
      where: { id, societyId: context.societyId }
    });

    if (!resident) {
      throw new Error('Resident request not found');
    }

    await this.prisma.flatResident.update({
      where: { id },
      data: {
        status: 'approved',
        approvedBy: adminUserId,
        approvedAt: new Date()
      }
    });

    return { success: true };
  }

  async generateInvoices(context: { societyId: string }, billingPeriod: string) {
    // We inline the logic instead of injecting BillingService to avoid circular dependency issues
    const config = await this.prisma.billingConfig.findUnique({
      where: { societyId: context.societyId },
    });

    if (!config) {
      return { success: false, message: 'Billing configuration not found. Please set up billing first.' };
    }

    const flats = await this.prisma.flat.findMany({
      where: { societyId: context.societyId, ownershipStatus: { not: 'vacant' } },
    });

    const rateTable = config.rateTable as Record<string, number>;
    const dueDate = new Date();
    dueDate.setDate(config.dueDay);
    if (new Date().getDate() > config.dueDay) {
      dueDate.setMonth(dueDate.getMonth() + 1);
    }

    let created = 0;
    let skipped = 0;

    for (const flat of flats) {
      const existing = await this.prisma.invoice.findFirst({
        where: { societyId: context.societyId, flatId: flat.id, billingPeriod, invoiceType: 'maintenance' },
      });

      if (existing) { skipped++; continue; }

      let amount = 0;
      if (config.billingModel === 'flat_rate') {
        amount = rateTable['default'] || 0;
      } else if (config.billingModel === 'per_flat_type') {
        amount = rateTable[flat.flatType || ''] || rateTable['default'] || 0;
      } else if (config.billingModel === 'per_sqft') {
        amount = (rateTable['per_sqft'] || 0) * Number(flat.areaSqft || 0);
      }

      if (amount <= 0) { skipped++; continue; }

      await this.prisma.invoice.create({
        data: {
          societyId: context.societyId,
          flatId: flat.id,
          billingPeriod,
          description: `Maintenance Charges - ${billingPeriod}`,
          amountDue: amount,
          lateFeeApplied: 0,
          totalDue: amount,
          dueDate,
          status: 'pending',
          invoiceType: 'maintenance',
        },
      });
      created++;
    }

    return { success: true, data: { created, skipped, total: flats.length } };
  }

  async getFinancialSummary(context: { societyId: string }) {
    const totalCollected = await this.prisma.payment.aggregate({
      where: { societyId: context.societyId, status: 'captured' },
      _sum: { amountPaid: true },
      _count: true,
    });

    const totalPending = await this.prisma.invoice.aggregate({
      where: { societyId: context.societyId, status: { in: ['pending', 'overdue'] } },
      _sum: { totalDue: true },
      _count: true,
    });

    const totalFlats = await this.prisma.flat.count({
      where: { societyId: context.societyId, ownershipStatus: { not: 'vacant' } },
    });

    const paidFlats = await this.prisma.invoice.count({
      where: { societyId: context.societyId, status: 'paid' },
    });

    return {
      success: true,
      data: {
        totalCollected: totalCollected._sum.amountPaid || 0,
        totalPending: totalPending._sum.totalDue || 0,
        totalPayments: totalCollected._count,
        pendingInvoices: totalPending._count,
        totalFlats,
        collectionRate: totalFlats > 0 ? Math.round((paidFlats / totalFlats) * 100) : 0,
      }
    };
  }

  async getVisitorsDashboard(context: { societyId: string }) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const visitors = await this.prisma.visitorPass.findMany({
      where: { societyId: context.societyId, validFrom: { gte: today } },
      include: { flat: { select: { flatNumber: true } } },
      orderBy: { validFrom: 'desc' }
    });

    let insideCount = 0;
    let expectedCount = 0;

    const mapped = visitors.map(v => {
      if (v.status === 'active' && v.entryAt && !v.exitAt) insideCount++;
      if (v.status === 'active' && !v.entryAt) expectedCount++;

      return {
        id: v.id,
        name: v.visitorName,
        flat: v.flat?.flatNumber || 'N/A',
        purpose: v.purpose,
        status: v.entryAt && !v.exitAt ? 'Inside' : (v.exitAt ? 'Exited' : 'Expected'),
        time: v.entryAt ? v.entryAt.toISOString() : v.validFrom.toISOString()
      };
    });

    return { success: true, data: { insideCount, expectedCount, visitors: mapped } };
  }

  async getAmenitiesDashboard(context: { societyId: string }) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const bookings = await this.prisma.amenityBooking.findMany({
      where: { 
        amenity: { societyId: context.societyId },
        slotStart: { gte: today }
      },
      include: { 
        amenity: { select: { name: true } },
        user: { select: { name: true } }
      },
      orderBy: { slotStart: 'asc' }
    });

    const mapped = bookings.map(b => ({
      id: b.id,
      amenity: b.amenity?.name || 'Unknown',
      resident: b.user?.name || 'Resident',
      time: `${b.slotStart.getHours().toString().padStart(2, '0')}:${b.slotStart.getMinutes().toString().padStart(2, '0')}`,
      status: b.status
    }));

    return { success: true, data: { todaysBookings: mapped.length, bookings: mapped } };
  }

  async getStaffDashboard(context: { societyId: string }) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const staff = await this.prisma.staff.findMany({
      where: { societyId: context.societyId, isActive: true },
      include: {
        attendance: {
          where: { date: { gte: today } }
        }
      }
    });

    let presentCount = 0;
    const mapped = staff.map(s => {
      const isPresent = s.attendance.length > 0 && s.attendance[0].status === 'present';
      if (isPresent) presentCount++;

      return {
        id: s.id,
        name: s.name,
        role: s.role.replace('_', ' '),
        rawRole: s.role,
        shift: s.shift || 'Any',
        phoneNumber: s.phoneNumber || '',
        salary: s.salary || 0,
        isActive: s.isActive,
        status: isPresent ? 'Present' : 'Absent',
        checkIn: isPresent ? s.attendance[0].inTime : '-'
      };
    });

    return { success: true, data: { totalStaff: staff.length, presentCount, staff: mapped } };
  }

  async getSecurityDashboard(context: { societyId: string }) {
    // Treat critical complaints in security category as SOS alerts
    const sosAlerts = await this.prisma.complaint.findMany({
      where: { 
        societyId: context.societyId, 
        category: 'security', 
        urgency: 'critical',
        status: { notIn: ['resolved', 'closed'] }
      },
      include: { flat: { select: { flatNumber: true } } },
      orderBy: { createdAt: 'desc' }
    });

    // Guards on duty
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const guardsOnDuty = await this.prisma.staffAttendance.count({
      where: {
        societyId: context.societyId,
        date: { gte: today },
        status: 'present',
        outTime: null,
        staff: { role: 'security_guard' }
      }
    });

    const mapped = sosAlerts.map(a => ({
      id: a.ticketNumber,
      time: a.createdAt.toISOString(),
      type: 'SOS Alert',
      location: a.flat.flatNumber,
      status: a.status
    }));

    return { success: true, data: { activeSosAlerts: mapped.length, guardsOnDuty, alerts: mapped } };
  }
}
