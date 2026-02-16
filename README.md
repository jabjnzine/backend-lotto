# Backend API - Lottery Online

NestJS Backend API สำหรับระบบขายหวยออนไลน์

## Environment Variables

สร้างไฟล์ `.env` จาก `.env.example` และตั้งค่าดังนี้:

```env
# Database (Supabase) - Connection Pooling สำหรับ application
DATABASE_URL=postgresql://postgres.[project-ref]:[YOUR-PASSWORD]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true

# Direct connection - ใช้สำหรับ migrations เท่านั้น
DIRECT_URL=postgresql://postgres.[project-ref]:[YOUR-PASSWORD]@aws-0-[region].pooler.supabase.com:5432/postgres

# JWT
JWT_SECRET=your-jwt-secret-key-change-this-in-production
JWT_EXPIRATION=15m

# App
PORT=3001
NODE_ENV=development
```

### Supabase Connection

- **DATABASE_URL**: ใช้ connection pooling (port 6543) สำหรับ application runtime
  - รองรับ transaction pooling mode
  - เหมาะสำหรับ production
  
- **DIRECT_URL**: ใช้ direct connection (port 5432) สำหรับ migrations เท่านั้น
  - Migrations ต้องใช้ direct connection เพราะ pgbouncer ไม่รองรับบาง operations
  - ใช้เฉพาะตอนรัน migrations

## Installation

```bash
npm install
```

## Running Migrations

```bash
# Generate migration
npm run migration:generate -- -n MigrationName

# Run migrations (ใช้ DIRECT_URL)
npm run migration:run

# Revert last migration
npm run migration:revert
```

## Development

```bash
npm run start:dev
```

API จะรันที่: http://localhost:3001/api/v1

## Production

```bash
npm run build
npm run start:prod
```

## API Documentation

ดูที่ `/README.md` ใน root directory สำหรับรายละเอียด API endpoints
