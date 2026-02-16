/**
 * สร้าง PostgreSQL connection string จาก environment variables
 */
export function buildDatabaseUrl(options?: {
  useDirectConnection?: boolean;
  usePooling?: boolean;
}): string {
  const {
    DB_HOST,
    DB_PORT,
    DB_DIRECT_PORT,
    DB_USER,
    DB_PASSWORD,
    DB_NAME,
  } = process.env;

  if (!DB_HOST || !DB_USER || !DB_PASSWORD || !DB_NAME) {
    throw new Error(
      'Missing required database environment variables: DB_HOST, DB_USER, DB_PASSWORD, DB_NAME',
    );
  }

  // ใช้ direct port สำหรับ migrations, pooling port สำหรับ application
  const port = options?.useDirectConnection
    ? DB_DIRECT_PORT || '5432'
    : DB_PORT || '6543';

  // สำหรับ connection pooling เพิ่ม query parameter
  const queryParams = options?.usePooling ? '?pgbouncer=true' : '';

  // Encode password เพื่อป้องกัน special characters ใน URL
  const encodedPassword = encodeURIComponent(DB_PASSWORD);

  return `postgresql://${DB_USER}:${encodedPassword}@${DB_HOST}:${port}/${DB_NAME}${queryParams}`;
}
