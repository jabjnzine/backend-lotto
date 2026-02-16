import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { LotteryRound } from '../../lottery/entities/lottery-round.entity';

export enum BetType {
  TWO_DIGIT = 'two_digit',
  THREE_DIGIT = 'three_digit',
  RUNNING = 'running',
  SET = 'set',
}

export enum BetStatus {
  PENDING = 'pending',
  WON = 'won',
  LOST = 'lost',
  CANCELLED = 'cancelled',
}

@Entity('bets')
export class Bet {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User)
  user: User;

  @Column()
  lotteryRoundId: string;

  @ManyToOne(() => LotteryRound, (round) => round.bets)
  lotteryRound: LotteryRound;

  @Column({
    type: 'enum',
    enum: BetType,
  })
  betType: BetType;

  @Column({ type: 'json' })
  numbers: string[];

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({
    type: 'enum',
    enum: BetStatus,
    default: BetStatus.PENDING,
  })
  status: BetStatus;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  payout: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
