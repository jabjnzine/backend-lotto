import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Bet, BetStatus } from './entities/bet.entity';
import { CreateBetDto } from './dto/create-bet.dto';
import { LotteryRound, LotteryRoundStatus } from '../lottery/entities/lottery-round.entity';
import { WalletsService } from '../wallet/wallets.service';
import { Transaction, TransactionType, TransactionStatus } from '../wallet/entities/transaction.entity';

@Injectable()
export class BetsService {
  constructor(
    @InjectRepository(Bet)
    private betsRepository: Repository<Bet>,
    @InjectRepository(LotteryRound)
    private lotteryRoundsRepository: Repository<LotteryRound>,
    @InjectRepository(Transaction)
    private transactionsRepository: Repository<Transaction>,
    private walletsService: WalletsService,
    private dataSource: DataSource,
  ) {}

  async create(userId: string, createBetDto: CreateBetDto): Promise<Bet> {
    const round = await this.lotteryRoundsRepository.findOne({
      where: { id: createBetDto.lotteryRoundId },
    });

    if (!round) {
      throw new NotFoundException('Lottery round not found');
    }

    if (round.status !== LotteryRoundStatus.OPEN) {
      throw new BadRequestException('Lottery round is not open for betting');
    }

    const now = new Date();
    if (now < round.openTime || now > round.closeTime) {
      throw new BadRequestException('Betting period is closed');
    }

    // ตรวจสอบ balance
    const wallet = await this.walletsService.findOneByUserId(userId);
    if (Number(wallet.balance) < createBetDto.amount) {
      throw new BadRequestException('Insufficient balance');
    }

    // สร้าง bet และหักเงินใน transaction เดียวกัน
    return this.dataSource.transaction(async (manager) => {
      // สร้าง bet
      const bet = manager.create(Bet, {
        ...createBetDto,
        userId,
        status: BetStatus.PENDING,
      });
      const savedBet = await manager.save(Bet, bet);

      // หักเงินจาก wallet
      wallet.balance = Number(wallet.balance) - createBetDto.amount;
      await manager.save(wallet);

      // สร้าง transaction record
      const transaction = manager.create(Transaction, {
        type: TransactionType.BET,
        amount: createBetDto.amount,
        status: TransactionStatus.COMPLETED,
        walletId: wallet.id,
        description: `Bet on ${round.roundNumber}`,
      });
      await manager.save(Transaction, transaction);

      return savedBet;
    });
  }

  async findMyBets(userId: string): Promise<Bet[]> {
    return this.betsRepository.find({
      where: { userId },
      relations: ['lotteryRound', 'lotteryRound.lotteryType'],
      order: { createdAt: 'DESC' },
    });
  }
}
