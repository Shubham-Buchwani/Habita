import { Controller, Get, Post, Query, Param, Body, UseGuards } from '@nestjs/common';
import { SocietiesService } from './societies.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { AuthTokenPayload, LinkFlatDto } from '@societyos/shared-types';

@Controller('societies')
@UseGuards(JwtAuthGuard)
export class SocietiesController {
  constructor(private readonly societiesService: SocietiesService) {}

  @Get('search')
  async search(@Query('q') query: string) {
    return this.societiesService.searchSocieties(query || '');
  }

  @Get(':id/blocks')
  async getBlocksAndFlats(@Param('id') id: string) {
    return this.societiesService.getBlocksAndFlats(id);
  }

  @Post('link-flat')
  async linkFlat(
    @CurrentUser() user: AuthTokenPayload,
    @Body() dto: LinkFlatDto,
  ) {
    return this.societiesService.linkUserToFlat(user.userId, dto);
  }
}
