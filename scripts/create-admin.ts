/**
 * Script สำหรับสร้าง Admin User แรก
 * 
 * วิธีใช้:
 * 1. ตั้งค่า DATABASE_URL ใน .env
 * 2. รัน: npx ts-node scripts/create-admin.ts
 * 3. หรือ: npm run create-admin (ถ้าเพิ่ม script ใน package.json)
 */

import * as bcrypt from 'bcrypt';
import { config } from 'dotenv';
import { User, UserRole, UserStatus } from '../src/modules/users/entities/user.entity';
import { Wallet } from '../src/modules/wallet/entities/wallet.entity';
import { AppDataSource } from '../src/data-source';

config();

async function createAdmin() {
  try {
    // Initialize database connection
    await AppDataSource.initialize();
    console.log('✅ Connected to database');

    const usersRepository = AppDataSource.getRepository(User);
    const walletsRepository = AppDataSource.getRepository(Wallet);

    // ข้อมูล Admin (สามารถแก้ไขได้)
    const username = process.env.ADMIN_USERNAME || 'admin';
    const password = process.env.ADMIN_PASSWORD || 'admin123';

    // ตรวจสอบว่ามี admin อยู่แล้วหรือไม่
    const existingAdmin = await usersRepository.findOne({
      where: { username },
    });

    if (existingAdmin) {
      console.log('⚠️  Admin user already exists:', username);
      console.log('   ถ้าต้องการสร้างใหม่ ให้ลบ user เดิมก่อน');
      await AppDataSource.destroy();
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // สร้าง Admin User
    const admin = usersRepository.create({
      username,
      password: hashedPassword,
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
    });

    const savedAdmin = await usersRepository.save(admin);
    console.log('✅ Admin user created:', savedAdmin.id);

    // สร้าง Wallet สำหรับ Admin
    const wallet = walletsRepository.create({
      userId: savedAdmin.id,
      balance: 0,
    });

    await walletsRepository.save(wallet);
    console.log('✅ Wallet created for admin');

    console.log('\n📋 Admin Credentials:');
    console.log('   Username:', username);
    console.log('   Password:', password);
    console.log('\n⚠️  อย่าลืมเปลี่ยนรหัสผ่านหลังจาก login!');

    await AppDataSource.destroy();
    console.log('\n✅ Done!');
  } catch (error) {
    console.error('❌ Error:', error);
    await AppDataSource.destroy();
    process.exit(1);
  }
}

createAdmin();
