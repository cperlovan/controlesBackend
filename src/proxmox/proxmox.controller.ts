import { Controller, Get, Post, Put, Delete, Param, Body, ParseIntPipe } from '@nestjs/common';
import { ProxmoxService } from './proxmox.service';
import { CreateProxmoxDto } from './dto/create-proxmox.dto';
import { UpdateProxmoxDto } from './dto/update-proxmox.dto';

@Controller('proxmox')
export class ProxmoxController {
  constructor(private readonly proxmoxService: ProxmoxService) {}

  @Post()
  create(@Body() createDto: CreateProxmoxDto) {
    return this.proxmoxService.create(createDto);
  }

  @Get()
  findAll() {
    return this.proxmoxService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.proxmoxService.findOne(id);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateDto: UpdateProxmoxDto) {
    return this.proxmoxService.update(id, updateDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.proxmoxService.remove(id);
  }
}
