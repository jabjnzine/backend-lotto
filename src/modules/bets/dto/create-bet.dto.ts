import { IsEnum, IsArray, IsNumber, Min, IsUUID } from 'class-validator';
import { BetType } from '../entities/bet.entity';

export class CreateBetDto {
  @IsUUID()
  lotteryRoundId: string;

  @IsEnum(BetType)
  betType: BetType;

  @IsArray()
  @IsArray({ each: true })
  numbers: string[];

  @IsNumber()
  @Min(1)
  amount: number;
}
