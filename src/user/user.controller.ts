import { Controller, Get, Post, Put, Delete, Body, Param, HttpException, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { UserService } from './user.service';
import { User, UserRole } from '../entities/user.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import * as bcrypt from 'bcrypt';

@Controller('user')
@UseGuards(JwtAuthGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  findAll(): Promise<User[]> {
    return this.userService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<User | null> {
    return this.userService.findOne(+id);
  }

  @Post()
  async create(@Body() user: Partial<User>, @Req() req: any): Promise<User> {
    const currentUser = req.user;
    if (currentUser.role !== UserRole.CAB && currentUser.role !== UserRole.INCIDENT_MANAGER) {
      throw new HttpException('No tienes permisos para crear usuarios. Solo CAB o Gerente de Incidentes pueden hacerlo.', HttpStatus.UNAUTHORIZED);
    }
    if (user.password) {
      user.password = await bcrypt.hash(user.password, 10);
    }
    return this.userService.create(user);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() user: Partial<User>, @Req() req: any): Promise<User> {
    const currentUser = req.user;
    if (currentUser.role !== UserRole.CAB && currentUser.role !== UserRole.INCIDENT_MANAGER) {
      throw new HttpException('No tienes permisos para actualizar usuarios. Solo CAB o Gerente de Incidentes pueden hacerlo.', HttpStatus.UNAUTHORIZED);
    }
    if (user.password) {
      user.password = await bcrypt.hash(user.password, 10);
    }
    return this.userService.update(+id, user);
  }

  @Delete(':id')
  async delete(@Param('id') id: string, @Req() req: any): Promise<void> {
    const currentUser = req.user;
    if (currentUser.role !== UserRole.CAB && currentUser.role !== UserRole.INCIDENT_MANAGER) {
      throw new HttpException('No tienes permisos para eliminar usuarios. Solo CAB o Gerente de Incidentes pueden hacerlo.', HttpStatus.UNAUTHORIZED);
    }
    return this.userService.delete(+id);
  }


}
