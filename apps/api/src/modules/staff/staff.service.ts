import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class StaffService {
  constructor(private readonly prisma: PrismaService) {}

  async listStaff(societyId: string) {
    const staff = await this.prisma.staff.findMany({
      where: { societyId, isActive: true },
      include: {
        attendance: {
          where: {
            date: {
              gte: new Date(new Date().toISOString().split('T')[0]),
              lt: new Date(new Date(Date.now() + 86400000).toISOString().split('T')[0]),
            },
          },
          take: 1,
        },
      },
      orderBy: { name: 'asc' },
    });

    // Map to include today's attendance status
    const mapped = staff.map((s) => ({
      ...s,
      todayStatus: s.attendance?.[0]?.status || null,
      todayInTime: s.attendance?.[0]?.inTime || null,
      todayOutTime: s.attendance?.[0]?.outTime || null,
    }));

    return { success: true, data: mapped };
  }

  async getStaffDetail(staffId: string) {
    const staff = await this.prisma.staff.findUnique({
      where: { id: staffId },
    });
    if (!staff) throw new NotFoundException('Staff not found');

    return { success: true, data: staff };
  }

  async createStaff(societyId: string, dto: { name: string; role: string; phoneNumber?: string; shift?: string; salary?: number }) {
    const staff = await this.prisma.staff.create({
      data: {
        societyId,
        name: dto.name,
        role: dto.role,
        phoneNumber: dto.phoneNumber,
        shift: dto.shift,
        salary: dto.salary,
        isActive: true,
      },
    });
    return { success: true, data: staff };
  }

  async updateStaff(staffId: string, societyId: string, dto: { name?: string; role?: string; phoneNumber?: string; shift?: string; salary?: number; isActive?: boolean }) {
    const staff = await this.prisma.staff.update({
      where: { id: staffId, societyId },
      data: dto,
    });
    return { success: true, data: staff };
  }

  async deleteStaff(staffId: string, societyId: string) {
    await this.prisma.staff.delete({
      where: { id: staffId, societyId },
    });
    return { success: true, data: { deleted: true } };
  }

  async markAttendance(staffId: string, societyId: string, dto: {
    date: string;
    status: string;
    inTime?: string;
    outTime?: string;
    markedBy?: string;
  }) {
    const today = new Date(dto.date);

    const attendance = await this.prisma.staffAttendance.upsert({
      where: {
        staffId_date: {
          staffId,
          date: today,
        },
      },
      create: {
        staffId,
        societyId,
        date: today,
        status: dto.status,
        inTime: dto.inTime,
        outTime: dto.outTime,
        markedBy: dto.markedBy,
      },
      update: {
        status: dto.status,
        inTime: dto.inTime,
        outTime: dto.outTime,
      },
    });

    return { success: true, data: attendance };
  }

  async getMonthlyAttendance(staffId: string, year: number, month: number) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0); // Last day of month

    const attendance = await this.prisma.staffAttendance.findMany({
      where: {
        staffId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { date: 'asc' },
    });

    const summary = {
      present: attendance.filter((a) => a.status === 'present').length,
      absent: attendance.filter((a) => a.status === 'absent').length,
      halfDay: attendance.filter((a) => a.status === 'half_day').length,
      total: attendance.length,
    };

    return { success: true, data: { records: attendance, summary } };
  }
}
