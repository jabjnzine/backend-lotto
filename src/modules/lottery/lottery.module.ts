import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LotteryService } from './lottery.service';
import { LotteryController } from './lottery.controller';
import { LotteryAdminController } from './admin/lottery-admin.controller';
import { LotteryType } from './entities/lottery-type.entity';
import { LotteryRound } from './entities/lottery-round.entity';

@Module({
  imports: [TypeOrmModule.forFeature([LotteryType, LotteryRound])],
  controllers: [LotteryController, LotteryAdminController],
  providers: [LotteryService],
  exports: [LotteryService],
})
export class LotteryModule {}
