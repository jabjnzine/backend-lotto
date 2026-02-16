import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Wallet } from './entities/wallet.entity';
import { Transaction, TransactionStatus, TransactionType } from './entities/transaction.entity';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { PaginationDto, PaginationResult } from '../../common/dto/pagination.dto';
import { paginateQuery } from '../../common/utils/pagination.util';

@Injectable()
export class WalletsService {
  constructor(
    @InjectRepository(Wallet)
    private walletsRepository: Repository<Wallet>,
    @InjectRepository(Transaction)
    private transactionsRepository: Repository<Transaction>,
    private dataSource: DataSource,
  ) {}

  async create(userId: string): Promise<Wallet> {
    const wallet = this.walletsRepository.create({ userId, balance: 0 });
    return this.walletsRepository.save(wallet);
  }

  async findOneByUserId(userId: string): Promise<Wallet> {
    const wallet = await this.walletsRepository.findOne({
      where: { userId },
      relations: ['transactions'],
    });
    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }
    return wallet;
  }

  async createTransaction(
    userId: string,
    createTransactionDto: CreateTransactionDto,
  ): Promise<Transaction> {
    const wallet = await this.findOneByUserId(userId);

    // ใช้ transaction เพื่อความปลอดภัย
    return this.dataSource.transaction(async (manager) => {
      const transaction = manager.create(Transaction, {
        ...createTransactionDto,
        walletId: wallet.id,
        status: TransactionStatus.PENDING,
      });

      return manager.save(Transaction, transaction);
    });
  }

  async approveTransaction(transactionId: string): Promise<Transaction> {
    return this.dataSource.transaction(async (manager) => {
      const transaction = await manager.findOne(Transaction, {
        where: { id: transactionId },
        relations: ['wallet'],
      });

      if (!transaction) {
        throw new NotFoundException('Transaction not found');
      }

      if (transaction.status !== TransactionStatus.PENDING) {
        throw new BadRequestException('Transaction already processed');
      }

      const wallet = await manager.findOne(Wallet, {
        where: { id: transaction.walletId },
      });

      if (!wallet) {
        throw new NotFoundException('Wallet not found');
      }

      // อัปเดต balance
      if (transaction.type === TransactionType.DEPOSIT) {
        wallet.balance = Number(wallet.balance) + Number(transaction.amount);
      } else if (transaction.type === TransactionType.WITHDRAW) {
        if (Number(wallet.balance) < Number(transaction.amount)) {
          throw new BadRequestException('Insufficient balance');
        }
        wallet.balance = Number(wallet.balance) - Number(transaction.amount);
      }

      transaction.status = TransactionStatus.APPROVED;
      await manager.save(Wallet, wallet);
      return manager.save(Transaction, transaction);
    });
  }

  async rejectTransaction(transactionId: string): Promise<Transaction> {
    const transaction = await this.transactionsRepository.findOne({
      where: { id: transactionId },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    if (transaction.status !== TransactionStatus.PENDING) {
      throw new BadRequestException('Transaction already processed');
    }

    transaction.status = TransactionStatus.REJECTED;
    return this.transactionsRepository.save(transaction);
  }

  async getTransactions(userId: string): Promise<Transaction[]> {
    const wallet = await this.findOneByUserId(userId);
    return this.transactionsRepository.find({
      where: { walletId: wallet.id },
      order: { createdAt: 'DESC' },
    });
  }

  async getAllTransactions(
    paginationDto?: PaginationDto,
  ): Promise<PaginationResult<Transaction> | Transaction[]> {
    const queryBuilder = this.transactionsRepository
      .createQueryBuilder('transaction')
      .leftJoinAndSelect('transaction.wallet', 'wallet')
      .orderBy('transaction.createdAt', 'DESC');

    if (paginationDto) {
      return paginateQuery<Transaction>(queryBuilder, paginationDto);
    }

    const transactions = await queryBuilder.getMany();
    return transactions;
  }

  async getPendingTransactions(
    paginationDto?: PaginationDto,
  ): Promise<PaginationResult<Transaction> | Transaction[]> {
    const queryBuilder = this.transactionsRepository
      .createQueryBuilder('transaction')
      .leftJoinAndSelect('transaction.wallet', 'wallet')
      .where('transaction.status = :status', { status: TransactionStatus.PENDING })
      .andWhere(
        '(transaction.type = :depositType OR transaction.type = :withdrawType)',
        {
          depositType: TransactionType.DEPOSIT,
          withdrawType: TransactionType.WITHDRAW,
        },
      )
      .orderBy('transaction.createdAt', 'DESC');

    if (paginationDto) {
      return paginateQuery<Transaction>(queryBuilder, paginationDto);
    }

    const transactions = await queryBuilder.getMany();
    return transactions;
  }
}
