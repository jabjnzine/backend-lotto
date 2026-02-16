# Database Configuration - Supabase

## Connection Types

### 1. Connection Pooling (สำหรับ Application)
- **Port**: 6543
- **ใช้สำหรับ**: Application runtime
- **ผ่าน**: pgbouncer (connection pooler)
- **ข้อดี**: 
  - รองรับ concurrent connections สูง
  - ประหยัด resources
  - เหมาะสำหรับ production

### 2. Direct Connection (สำหรับ Migrations)
- **Port**: 5432
- **ใช้สำหรับ**: Migrations เท่านั้น
- **ผ่าน**: Direct connection (ไม่ผ่าน pgbouncer)
- **เหตุผล**: 
  - Migrations ต้องการ direct connection
  - pgbouncer ไม่รองรับบาง operations เช่น CREATE INDEX CONCURRENTLY

## Setup (แนะนำ: แยกเป็น Environment Variables)

### วิธีที่ 1: แยกเป็น Environment Variables (แนะนำ)

ตั้งค่าใน `.env`:
```env
# Database Configuration
DB_HOST=aws-1-ap-southeast-2.pooler.supabase.com
DB_PORT=6543                    # สำหรับ application (pooling)
DB_DIRECT_PORT=5432             # สำหรับ migrations (direct)
DB_USER=postgres.pmsaamwadiwhixixtaed
DB_PASSWORD=your-password-here
DB_NAME=postgres
```

**ข้อดี**:
- ✅ ปลอดภัยกว่า (password แยกออกมา)
- ✅ จัดการง่าย (เปลี่ยน host/port ได้ง่าย)
- ✅ อ่านง่าย (เห็น config ชัดเจน)
- ✅ ไม่ต้อง encode password ใน URL

### วิธีที่ 2: ใช้ Connection String (Backward Compatible)

ตั้งค่าใน `.env`:
```env
# Connection Pooling สำหรับ application
DATABASE_URL=postgresql://postgres.pmsaamwadiwhixixtaed:[PASSWORD]@aws-1-ap-southeast-2.pooler.supabase.com:6543/postgres?pgbouncer=true

# Direct Connection สำหรับ migrations
DIRECT_URL=postgresql://postgres.pmsaamwadiwhixixtaed:[PASSWORD]@aws-1-ap-southeast-2.pooler.supabase.com:5432/postgres
```

## การหา Database Config จาก Supabase

1. ไปที่ Supabase Dashboard → Settings → Database
2. **สำหรับ Connection Pooling**:
   - Connection Pooling → Connection string
   - แยกออกมาเป็น: host, port (6543), user, password, database
3. **สำหรับ Direct Connection**:
   - Connection string → Direct connection
   - แยกออกมาเป็น: host, port (5432), user, password, database

## Usage

- **Application**: ใช้ connection pooling (port 6543) อัตโนมัติ
- **Migrations**: ใช้ direct connection (port 5432) อัตโนมัติ

## Important Notes

⚠️ **อย่าใช้ direct connection สำหรับ application runtime** เพราะจะทำให้เกิด connection exhaustion

✅ **ใช้ connection pooling สำหรับ application** เพื่อให้ได้ connection pooling benefits

✅ **ใช้ direct connection สำหรับ migrations เท่านั้น**

✅ **Password จะถูก encode อัตโนมัติ** เพื่อป้องกัน special characters ใน URL
