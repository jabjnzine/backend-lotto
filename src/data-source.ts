import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { User } from './modules/users/entities/user.entity';
import { Wallet } from './modules/wallet/entities/wallet.entity';
import { Transaction } from './modules/wallet/entities/transaction.entity';
import { LotteryType } from './modules/lottery/entities/lottery-type.entity';
import { LotteryRound } from './modules/lottery/entities/lottery-round.entity';
import { Bet } from './modules/bets/entities/bet.entity';
import { RefreshToken } from './modules/auth/entities/refresh-token.entity';
import { buildDatabaseUrl } from './common/utils/database.util';

config();

// ใช้ direct connection สำหรับ migrations (ไม่ผ่าน pgbouncer)
// เพราะ migrations ต้องการ direct connection
// ถ้ายังใช้ DATABASE_URL หรือ DIRECT_URL อยู่จะ fallback ไปใช้ก่อน
const databaseUrl =
  process.env.DIRECT_URL ||
  process.env.DATABASE_URL ||
  buildDatabaseUrl({ useDirectConnection: true });

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: databaseUrl,
  entities: [User, Wallet, Transaction, LotteryType, LotteryRound, Bet, RefreshToken],
  migrations: ['migrations/**/*.ts'],
  synchronize: false, // ใช้ migrations แทน
  logging: process.env.NODE_ENV === 'development',
});

// Initialize data source
if (require.main === module) {
  AppDataSource.initialize()
    .then(() => {
      console.log('✅ Data Source has been initialized!');
    })
    .catch((err) => {
      console.error('❌ Error during Data Source initialization:', err);
    });
}
