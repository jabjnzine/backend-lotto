import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LotteryType } from './entities/lottery-type.entity';
import { LotteryRound, LotteryRoundStatus } from './entities/lottery-round.entity';
import { CreateLotteryRoundDto } from './dto/create-lottery-round.dto';
import { UpdateLotteryRoundResultDto } from './dto/update-lottery-round-result.dto';
import { PaginationDto, PaginationResult } from '../../common/dto/pagination.dto';
import { paginateQuery } from '../../common/utils/pagination.util';

@Injectable()
export class LotteryService {
  constructor(
    @InjectRepository(LotteryType)
    private lotteryTypesRepository: Repository<LotteryType>,
    @InjectRepository(LotteryRound)
    private lotteryRoundsRepository: Repository<LotteryRound>,
  ) {}

  async findAllTypes(paginationDto?: PaginationDto): Promise<PaginationResult<LotteryType> | LotteryType[]> {
    const queryBuilder = this.lotteryTypesRepository
      .createQueryBuilder('lotteryType')
      .where('lotteryType.status = :status', { status: 'active' })
      .orderBy('lotteryType.createdAt', 'DESC');

    if (paginationDto) {
      return paginateQuery<LotteryType>(queryBuilder, paginationDto);
    }

    const types = await queryBuilder.getMany();
    return types;
  }

  async findOpenRounds(paginationDto?: PaginationDto): Promise<PaginationResult<LotteryRound> | LotteryRound[]> {
    const queryBuilder = this.lotteryRoundsRepository
      .createQueryBuilder('round')
      .leftJoinAndSelect('round.lotteryType', 'lotteryType')
      .where('round.status = :status', { status: LotteryRoundStatus.OPEN })
      .orderBy('round.closeTime', 'ASC');

    if (paginationDto) {
      return paginateQuery<LotteryRound>(queryBuilder, paginationDto);
    }

    const rounds = await queryBuilder.getMany();
    return rounds;
  }

  async findAllRounds(paginationDto?: PaginationDto): Promise<PaginationResult<LotteryRound> | LotteryRound[]> {
    const queryBuilder = this.lotteryRoundsRepository
      .createQueryBuilder('round')
      .leftJoinAndSelect('round.lotteryType', 'lotteryType')
      .orderBy('round.createdAt', 'DESC');

    if (paginationDto) {
      return paginateQuery<LotteryRound>(queryBuilder, paginationDto);
    }

    const rounds = await queryBuilder.getMany();
    return rounds;
  }

  async createRound(
    createRoundDto: CreateLotteryRoundDto,
  ): Promise<LotteryRound> {
    const lotteryType = await this.lotteryTypesRepository.findOne({
      where: { id: createRoundDto.lotteryTypeId },
    });

    if (!lotteryType) {
      throw new NotFoundException('Lottery type not found');
    }

    const round = this.lotteryRoundsRepository.create({
      ...createRoundDto,
      openTime: new Date(createRoundDto.openTime),
      closeTime: new Date(createRoundDto.closeTime),
    });

    return this.lotteryRoundsRepository.save(round);
  }

  async updateRoundResult(
    id: string,
    updateResultDto: UpdateLotteryRoundResultDto,
  ): Promise<LotteryRound> {
    const round = await this.lotteryRoundsRepository.findOne({
      where: { id },
    });

    if (!round) {
      throw new NotFoundException('Lottery round not found');
    }

    round.result = updateResultDto.result;
    round.status = LotteryRoundStatus.COMPLETED;
    return this.lotteryRoundsRepository.save(round);
  }
}
