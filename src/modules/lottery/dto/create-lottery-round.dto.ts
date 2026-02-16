import { IsString, IsDateString, IsUUID } from 'class-validator';

export class CreateLotteryRoundDto {
  @IsUUID()
  lotteryTypeId: string;

  @IsString()
  roundNumber: string;

  @IsDateString()
  openTime: string;

  @IsDateString()
  closeTime: string;
}
