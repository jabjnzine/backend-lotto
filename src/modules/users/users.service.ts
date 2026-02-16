import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { PaginationDto, PaginationResult } from '../../common/dto/pagination.dto';
import { paginateQuery } from '../../common/utils/pagination.util';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(createUserDto: Partial<User>): Promise<User> {
    const user = this.usersRepository.create(createUserDto);
    return this.usersRepository.save(user);
  }

  async findAll(paginationDto?: PaginationDto): Promise<PaginationResult<User> | User[]> {
    const queryBuilder = this.usersRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.wallet', 'wallet')
      .select([
        'user.id',
        'user.username',
        'user.role',
        'user.status',
        'user.createdAt',
        'user.updatedAt',
        'wallet.id',
        'wallet.balance',
      ])
      .orderBy('user.createdAt', 'DESC');

    if (paginationDto) {
      return paginateQuery<User>(queryBuilder, paginationDto);
    }

    // ถ้าไม่มี pagination ให้ return แบบเดิม
    const users = await queryBuilder.getMany();
    return users;
  }

  async findOne(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: ['wallet'],
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { username },
      relations: ['wallet'],
    });
  }

  async update(id: string, updateUserDto: Partial<User>): Promise<User> {
    const user = await this.findOne(id);
    Object.assign(user, updateUserDto);
    return this.usersRepository.save(user);
  }

  async deactivate(id: string): Promise<User> {
    return this.update(id, { status: 'inactive' as any });
  }
}
