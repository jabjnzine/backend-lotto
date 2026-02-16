import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { UsersService } from '../users/users.service';
import { WalletsService } from '../wallet/wallets.service';
import { RefreshToken } from './entities/refresh-token.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private walletsService: WalletsService,
    private jwtService: JwtService,
    private configService: ConfigService,
    @InjectRepository(RefreshToken)
    private refreshTokenRepository: Repository<RefreshToken>,
  ) {}

  async register(registerDto: RegisterDto) {
    const existingUser = await this.usersService.findByUsername(
      registerDto.username,
    );
    if (existingUser) {
      throw new ConflictException('Username already exists');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);
    const user = await this.usersService.create({
      ...registerDto,
      password: hashedPassword,
    });

    // สร้าง wallet สำหรับ user ใหม่
    await this.walletsService.create(user.id);

    const payload = { sub: user.id, username: user.username, role: user.role };
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = await this.generateRefreshToken(user.id);

    return {
      access_token: accessToken,
      refresh_token: refreshToken.token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
      },
    };
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByUsername(loginDto.username);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.status !== 'active') {
      throw new UnauthorizedException('Account is inactive');
    }

    const payload = { sub: user.id, username: user.username, role: user.role };
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = await this.generateRefreshToken(user.id);

    return {
      access_token: accessToken,
      refresh_token: refreshToken.token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
      },
    };
  }

  async refresh(refreshTokenDto: RefreshTokenDto) {
    const { refresh_token } = refreshTokenDto;

    // ค้นหา refresh token ใน database
    const tokenRecord = await this.refreshTokenRepository.findOne({
      where: { token: refresh_token },
      relations: ['user'],
    });

    if (!tokenRecord) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // ตรวจสอบว่า token ยังไม่หมดอายุ
    if (tokenRecord.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token expired');
    }

    // ตรวจสอบว่า token ยังไม่ถูก revoke
    if (tokenRecord.revoked) {
      throw new UnauthorizedException('Refresh token revoked');
    }

    // ตรวจสอบ user status
    if (tokenRecord.user.status !== 'active') {
      throw new UnauthorizedException('Account is inactive');
    }

    // สร้าง access token ใหม่
    const payload = {
      sub: tokenRecord.user.id,
      username: tokenRecord.user.username,
      role: tokenRecord.user.role,
    };
    const accessToken = this.jwtService.sign(payload);

    return {
      access_token: accessToken,
      refresh_token: refresh_token, // คืน refresh token เดิม (หรือสร้างใหม่ก็ได้)
      user: {
        id: tokenRecord.user.id,
        username: tokenRecord.user.username,
        role: tokenRecord.user.role,
      },
    };
  }

  async logout(refreshToken: string) {
    // Revoke refresh token
    const tokenRecord = await this.refreshTokenRepository.findOne({
      where: { token: refreshToken },
    });

    if (tokenRecord) {
      tokenRecord.revoked = true;
      await this.refreshTokenRepository.save(tokenRecord);
    }
  }

  private async generateRefreshToken(userId: string): Promise<RefreshToken> {
    // สร้าง random token
    const token = crypto.randomBytes(32).toString('hex');

    // ตั้งวันหมดอายุ (7 วัน)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    // ลบ refresh tokens เก่าที่หมดอายุแล้ว
    await this.refreshTokenRepository
      .createQueryBuilder()
      .delete()
      .where('userId = :userId', { userId })
      .andWhere('expiresAt < :now', { now: new Date() })
      .execute();

    // สร้าง refresh token ใหม่
    const refreshToken = this.refreshTokenRepository.create({
      userId,
      token,
      expiresAt,
      revoked: false,
    });

    return this.refreshTokenRepository.save(refreshToken);
  }
}
