import { Controller, Get, UseGuards, Query } from '@nestjs/common';
import { UsageService } from './usage.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('usage')
@Controller('api/usage')
@UseGuards(JwtAuthGuard)
export class UsageController {
  constructor(private usageService: UsageService) {}

  @Get('daily')
  async daily(@Query('clientId') clientId?: string) {
    return this.usageService.getDailyUsage(clientId);
  }

  @Get('top')
  async top() {
    return this.usageService.getTopClients();
  }
}