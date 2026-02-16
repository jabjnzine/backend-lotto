import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Bet, BetStatus } from '../bets/entities/bet.entity';
import { Transaction, TransactionType, TransactionStatus } from '../wallet/entities/transaction.entity';
import { LotteryRound } from '../lottery/entities/lottery-round.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Bet)
    private betsRepository: Repository<Bet>,
    @InjectRepository(Transaction)
    private transactionsRepository: Repository<Transaction>,
    @InjectRepository(LotteryRound)
    private lotteryRoundsRepository: Repository<LotteryRound>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async getReports() {
    // ยอดแทงรวม
    const totalBets = await this.betsRepository
      .createQueryBuilder('bet')
      .select('SUM(bet.amount)', 'total')
      .getRawOne();

    // ยอดถูก (bets ที่ status = won)
    const totalWins = await this.betsRepository
      .createQueryBuilder('bet')
      .select('SUM(bet.payout)', 'total')
      .where('bet.status = :status', { status: BetStatus.WON })
      .getRawOne();

    // จำนวนผู้ใช้ทั้งหมด
    const totalUsers = await this.usersRepository.count();

    // รอบที่เปิดอยู่
    const activeRounds = await this.lotteryRoundsRepository.count({
      where: { status: 'open' as any },
    });

    // ยอดเติมเงินทั้งหมด
    const totalDeposits = await this.transactionsRepository
      .createQueryBuilder('transaction')
      .select('SUM(transaction.amount)', 'total')
      .where('transaction.type = :type', { type: TransactionType.DEPOSIT })
      .andWhere('transaction.status = :status', { status: TransactionStatus.APPROVED })
      .getRawOne();

    // ยอดถอนเงินทั้งหมด
    const totalWithdraws = await this.transactionsRepository
      .createQueryBuilder('transaction')
      .select('SUM(transaction.amount)', 'total')
      .where('transaction.type = :type', { type: TransactionType.WITHDRAW })
      .andWhere('transaction.status = :status', { status: TransactionStatus.APPROVED })
      .getRawOne();

    const totalBetsAmount = Number(totalBets?.total || 0);
    const totalWinsAmount = Number(totalWins?.total || 0);
    const profit = totalBetsAmount - totalWinsAmount;

    return {
      totalBets: totalBetsAmount,
      totalWins: totalWinsAmount,
      profit,
      totalUsers: totalUsers || 0, // count() คืนค่า number โดยตรง
      activeRounds,
      totalDeposits: Number(totalDeposits?.total || 0),
      totalWithdraws: Number(totalWithdraws?.total || 0),
    };
  }
}
