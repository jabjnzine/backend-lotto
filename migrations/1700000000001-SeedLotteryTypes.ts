import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedLotteryTypes1700000000001 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO lottery_types (id, name, code, status, "createdAt", "updatedAt")
      VALUES
        (gen_random_uuid(), 'หวยรัฐบาล', 'government', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
        (gen_random_uuid(), 'หวยลาว', 'laos', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
        (gen_random_uuid(), 'หวยฮานอย', 'hanoi', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
        (gen_random_uuid(), 'หวยยี่กี', 'yeekee', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      ON CONFLICT (code) DO NOTHING;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM lottery_types WHERE code IN ('government', 'laos', 'hanoi', 'yeekee');
    `);
  }
}
