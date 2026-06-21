import { Controller, Get, Post, Delete, Body, Param, Req, Query, UseGuards } from '@nestjs/common';
import { AmenitiesService } from './amenities.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TenantScopeGuard } from '../auth/tenant-scope.guard';

@Controller('amenities')
@UseGuards(JwtAuthGuard, TenantScopeGuard)
export class AmenitiesController {
  constructor(private readonly amenitiesService: AmenitiesService) {}

  @Get()
  async listAmenities(@Req() req: any) {
    const societyId = req.headers['x-society-id'] || req.user.societyId;
    return this.amenitiesService.listAmenities(societyId);
  }

  @Get(':id/slots')
  async getSlots(@Param('id') id: string, @Query('date') date: string) {
    return this.amenitiesService.getSlots(id, date);
  }

  @Post('book')
  async bookSlot(@Req() req: any, @Body() dto: any) {
    return this.amenitiesService.bookSlot(req.user.userId, dto);
  }

  @Get('bookings/mine')
  async getMyBookings(@Req() req: any) {
    return this.amenitiesService.getMyBookings(req.user.userId);
  }

  @Delete('bookings/:id')
  async cancelBooking(@Param('id') id: string, @Req() req: any) {
    return this.amenitiesService.cancelBooking(id, req.user.userId);
  }
}
