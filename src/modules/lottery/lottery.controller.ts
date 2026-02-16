import { Controller, Get, Post, Put, Param, Body, UseGuards, Query } from '@nestjs/common';
import { LotteryService } from './lottery.service';
import { CreateLotteryRoundDto } from './dto/create-lottery-round.dto';
import { UpdateLotteryRoundResultDto } from './dto/update-lottery-round-result.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Public } from '../../common/decorators/public.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Controller('lottery')
export class LotteryController {
  constructor(private readonly lotteryService: LotteryService) {}

  @Public()
  @Get('types')
  findAllTypes(@Query() paginationDto?: PaginationDto) {
    return this.lotteryService.findAllTypes(paginationDto);
  }

  @Public()
  @Get('rounds/open')
  findOpenRounds(@Query() paginationDto?: PaginationDto) {
    return this.lotteryService.findOpenRounds(paginationDto);
  }
}
