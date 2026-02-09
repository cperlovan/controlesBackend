import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { ProblemService } from './problem.service';
import { Problem } from '../entities/problem.entity';

@Controller('problem')
export class ProblemController {
  constructor(private readonly problemService: ProblemService) {}

  @Get()
  findAll(): Promise<Problem[]> {
    return this.problemService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<Problem | null> {
    return this.problemService.findOne(+id);
  }

  @Post()
  create(@Body() body: { problem: Partial<Problem>; userId: number }): Promise<Problem> {
    return this.problemService.create(body.problem, body.userId);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() problem: Partial<Problem>): Promise<Problem> {
    return this.problemService.update(+id, problem);
  }

  @Delete(':id')
  delete(@Param('id') id: string): Promise<void> {
    return this.problemService.delete(+id);
  }
}
