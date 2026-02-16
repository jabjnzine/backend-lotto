import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { LotteryType } from './lottery-type.entity';
import { Bet } from '../../bets/entities/bet.entity';

export enum LotteryRoundStatus {
  OPEN = 'open',
  CLOSED = 'closed',
  DRAWING = 'drawing',
  COMPLETED = 'completed',
}

@Entity('lottery_rounds')
export class LotteryRound {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  lotteryTypeId: string;

  @ManyToOne(() => LotteryType, (lotteryType) => lotteryType.rounds)
  lotteryType: LotteryType;

  @Column()
  roundNumber: string;

  @Column({ type: 'timestamp' })
  openTime: Date;

  @Column({ type: 'timestamp' })
  closeTime: Date;

  @Column({
    type: 'enum',
    enum: LotteryRoundStatus,
    default: LotteryRoundStatus.OPEN,
  })
  status: LotteryRoundStatus;

  @Column({ type: 'json', nullable: true })
  result: {
    firstPrize?: string;
    lastTwoDigits?: string;
    lastThreeDigits?: string;
  };

  @OneToMany(() => Bet, (bet) => bet.lotteryRound)
  bets: Bet[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
