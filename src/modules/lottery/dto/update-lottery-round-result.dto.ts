import { IsObject, IsOptional, IsString } from 'class-validator';

export class UpdateLotteryRoundResultDto {
  @IsObject()
  @IsOptional()
  result?: {
    firstPrize?: string;
    lastTwoDigits?: string;
    lastThreeDigits?: string;
  };
}
