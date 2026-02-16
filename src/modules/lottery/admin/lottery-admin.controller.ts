import { Controller, Get, Post, Put, Param, Body, UseGuards, Query } from '@nestjs/common';
import { LotteryService } from '../lottery.service';
import { CreateLotteryRoundDto } from '../dto/create-lottery-round.dto';
import { UpdateLotteryRoundResultDto } from '../dto/update-lottery-round-result.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { UserRole } from '../../users/entities/user.entity';
import { PaginationDto } from '../../../common/dto/pagination.dto';

@Controller('lottery/admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class LotteryAdminController {
  constructor(private readonly lotteryService: LotteryService) {}

  @Get('rounds')
  findAllRounds(@Query() paginationDto?: PaginationDto) {
    return this.lotteryService.findAllRounds(paginationDto);
  }

  @Post('rounds')
  createRound(@Body() createRoundDto: CreateLotteryRoundDto) {
    return this.lotteryService.createRound(createRoundDto);
  }

  @Put('rounds/:id/result')
  updateRoundResult(
    @Param('id') id: string,
    @Body() updateResultDto: UpdateLotteryRoundResultDto,
  ) {
    return this.lotteryService.updateRoundResult(id, updateResultDto);
  }
}
