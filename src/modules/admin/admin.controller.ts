import { Controller, Get, Put, Param, UseGuards, Query } from '@nestjs/common';
import { WalletsService } from '../wallet/wallets.service';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(
    private readonly walletsService: WalletsService,
    private readonly adminService: AdminService,
  ) {}

  @Get('transactions')
  getAllTransactions(
    @Query('status') status?: string,
    @Query() paginationDto?: PaginationDto,
  ) {
    if (status === 'pending') {
      return this.walletsService.getPendingTransactions(paginationDto);
    }
    return this.walletsService.getAllTransactions(paginationDto);
  }

  @Put('transactions/:id/approve')
  approveTransaction(@Param('id') id: string) {
    return this.walletsService.approveTransaction(id);
  }

  @Put('transactions/:id/reject')
  rejectTransaction(@Param('id') id: string) {
    return this.walletsService.rejectTransaction(id);
  }

  @Get('reports')
  async getReports() {
    return this.adminService.getReports();
  }
}
