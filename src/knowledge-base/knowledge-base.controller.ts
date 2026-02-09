import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { KnowledgeBaseService } from './knowledge-base.service';
import { KnowledgeBase } from '../entities/knowledge-base.entity';

@Controller('knowledge-base')
export class KnowledgeBaseController {
  constructor(private readonly kbService: KnowledgeBaseService) {}

  @Get()
  findAll(): Promise<KnowledgeBase[]> {
    return this.kbService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<KnowledgeBase | null> {
    return this.kbService.findOne(+id);
  }

  @Post()
  create(@Body() body: { kb: Partial<KnowledgeBase>; userId: number; incidentIds?: number[]; problemIds?: number[] }): Promise<KnowledgeBase> {
    return this.kbService.create(body.kb, body.userId, body.incidentIds, body.problemIds);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() body: { kb: Partial<KnowledgeBase>; incidentIds?: number[]; problemIds?: number[] }
  ): Promise<KnowledgeBase> {
    return this.kbService.update(+id, body.kb, body.incidentIds, body.problemIds);
  }

  @Delete(':id')
  delete(@Param('id') id: string): Promise<void> {
    return this.kbService.delete(+id);
  }
}