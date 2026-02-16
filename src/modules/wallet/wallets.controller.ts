import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Query,
} from '@nestjs/common';
import { WalletsService } from './wallets.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('wallet')
@UseGuards(JwtAuthGuard)
export class WalletsController {
  constructor(private readonly walletsService: WalletsService) {}

  @Get()
  async getWallet(@CurrentUser() user: any) {
    const wallet = await this.walletsService.findOneByUserId(user.id);
    return {
      id: wallet.id,
      balance: wallet.balance,
      userId: wallet.userId,
    };
  }

  @Post('deposit')
  async deposit(
    @CurrentUser() user: any,
    @Body() createTransactionDto: CreateTransactionDto,
  ) {
    return this.walletsService.createTransaction(user.id, {
      ...createTransactionDto,
      type: 'deposit' as any,
    });
  }

  @Post('withdraw')
  async withdraw(
    @CurrentUser() user: any,
    @Body() createTransactionDto: CreateTransactionDto,
  ) {
    return this.walletsService.createTransaction(user.id, {
      ...createTransactionDto,
      type: 'withdraw' as any,
    });
  }

  @Get('transactions')
  async getTransactions(@CurrentUser() user: any) {
    return this.walletsService.getTransactions(user.id);
  }
}
