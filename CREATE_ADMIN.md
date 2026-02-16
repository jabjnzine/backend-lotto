# สร้าง Admin User

## วิธีที่ 1: ใช้ Script (แนะนำ)

```bash
cd backend
npm run create-admin
```

**Default Credentials:**
- Username: `admin`
- Password: `admin123`
- Email: `admin@example.com`

**Custom Credentials:**
สามารถตั้งค่าใน `.env`:
```env
ADMIN_USERNAME=myadmin
ADMIN_PASSWORD=mypassword123
ADMIN_EMAIL=admin@mydomain.com
```

## วิธีที่ 2: ใช้ Postman/API Client

### ขั้นตอนที่ 1: สร้าง User ธรรมดา

**POST** `http://localhost:3001/api/v1/auth/register`

```json
{
  "username": "admin",
  "password": "admin123"
}
```

### ขั้นตอนที่ 2: แก้ Role เป็น Admin

เชื่อมต่อ database แล้วรัน SQL:

```sql
UPDATE users 
SET role = 'admin' 
WHERE username = 'admin';
```

## วิธีที่ 3: สร้างผ่าน SQL โดยตรง

```sql
-- Hash password สำหรับ 'admin123' (ต้อง hash ก่อน)
INSERT INTO users (id, username, password, role, status, "createdAt", "updatedAt")
VALUES (
  gen_random_uuid(),
  'admin',
  '$2b$10$YourHashedPasswordHere', -- ใช้ bcrypt hash
  'admin',
  'active',
  NOW(),
  NOW()
);

-- สร้าง Wallet
INSERT INTO wallets (id, "userId", balance, "createdAt", "updatedAt")
VALUES (
  gen_random_uuid(),
  (SELECT id FROM users WHERE username = 'admin'),
  0,
  NOW(),
  NOW()
);
```

## หมายเหตุ

⚠️ **อย่าลืมเปลี่ยนรหัสผ่านหลังจาก login!**

✅ **แนะนำให้ใช้วิธีที่ 1 (Script)** เพราะจะ hash password ให้อัตโนมัติและสร้าง wallet ให้ด้วย
