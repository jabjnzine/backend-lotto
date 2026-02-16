import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { WalletModule } from '../wallet/wallet.module';
import { Bet } from '../bets/entities/bet.entity';
import { Transaction } from '../wallet/entities/transaction.entity';
import { LotteryRound } from '../lottery/entities/lottery-round.entity';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [
    WalletModule,
    TypeOrmModule.forFeature([Bet, Transaction, LotteryRound, User]),
  ],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
