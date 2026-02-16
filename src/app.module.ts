import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { WalletModule } from './modules/wallet/wallet.module';
import { LotteryModule } from './modules/lottery/lottery.module';
import { BetsModule } from './modules/bets/bets.module';
import { AdminModule } from './modules/admin/admin.module';
import { User } from './modules/users/entities/user.entity';
import { Wallet } from './modules/wallet/entities/wallet.entity';
import { Transaction } from './modules/wallet/entities/transaction.entity';
import { LotteryType } from './modules/lottery/entities/lottery-type.entity';
import { LotteryRound } from './modules/lottery/entities/lottery-round.entity';
import { Bet } from './modules/bets/entities/bet.entity';
import { RefreshToken } from './modules/auth/entities/refresh-token.entity';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { buildDatabaseUrl } from './common/utils/database.util';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        // ใช้ DATABASE_URL ถ้ามี (backward compatibility)
        // หรือสร้างจาก env variables แยกกัน
        const databaseUrl =
          configService.get<string>('DATABASE_URL') ||
          buildDatabaseUrl({ usePooling: true });

        return {
          type: 'postgres',
        url: databaseUrl,
        entities: [User, Wallet, Transaction, LotteryType, LotteryRound, Bet, RefreshToken],
        synchronize: false, // ใช้ migrations แทน
          logging: configService.get<string>('NODE_ENV') === 'development',
          extra: {
            max: 20, // Maximum pool size
            connectionTimeoutMillis: 2000,
            // สำหรับ Supabase connection pooling
            ssl: configService.get<string>('NODE_ENV') === 'production'
              ? { rejectUnauthorized: false }
              : false,
          },
        };
      },
      inject: [ConfigService],
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 1 minute
        limit: 10, // 10 requests per minute
      },
    ]),
    AuthModule,
    UsersModule,
    WalletModule,
    LotteryModule,
    BetsModule,
    AdminModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
