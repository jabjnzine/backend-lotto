import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { LotteryRound } from './lottery-round.entity';

export enum LotteryTypeStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

@Entity('lottery_types')
export class LotteryType {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ unique: true })
  code: string;

  @Column({
    type: 'enum',
    enum: LotteryTypeStatus,
    default: LotteryTypeStatus.ACTIVE,
  })
  status: LotteryTypeStatus;

  @OneToMany(() => LotteryRound, (round) => round.lotteryType)
  rounds: LotteryRound[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
