import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { IncidentService } from './incident.service';
import { Incident } from '../entities/incident.entity';

@Controller('incident')
export class IncidentController {
  constructor(private readonly incidentService: IncidentService) {}

  @Get()
  findAll(): Promise<Incident[]> {
    return this.incidentService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<Incident | null> {
    return this.incidentService.findOne(+id);
  }

  @Post()
  create(@Body() body: { incident: Partial<Incident>; userId: number }): Promise<Incident> {
    return this.incidentService.create(body.incident, body.userId);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: { incident: Partial<Incident>; userId: number }): Promise<Incident> {
    return this.incidentService.update(+id, body.incident, body.userId);
  }

  @Delete(':id')
  delete(@Param('id') id: string): Promise<void> {
    return this.incidentService.delete(+id);
  }
}
