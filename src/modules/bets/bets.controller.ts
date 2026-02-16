import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { BetsService } from './bets.service';
import { CreateBetDto } from './dto/create-bet.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('bets')
@UseGuards(JwtAuthGuard)
export class BetsController {
  constructor(private readonly betsService: BetsService) {}

  @Post()
  create(@CurrentUser() user: any, @Body() createBetDto: CreateBetDto) {
    return this.betsService.create(user.id, createBetDto);
  }

  @Get('my-bets')
  findMyBets(@CurrentUser() user: any) {
    return this.betsService.findMyBets(user.id);
  }
}
