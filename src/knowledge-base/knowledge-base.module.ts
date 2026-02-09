import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { KnowledgeBase } from '../entities/knowledge-base.entity';
import { User } from '../entities/user.entity';
import { Incident } from '../entities/incident.entity';
import { Problem } from '../entities/problem.entity';
import { KnowledgeBaseService } from './knowledge-base.service';
import { KnowledgeBaseController } from './knowledge-base.controller';

@Module({
  imports: [TypeOrmModule.forFeature([KnowledgeBase, User, Incident, Problem])],
  providers: [KnowledgeBaseService],
  controllers: [KnowledgeBaseController],
  exports: [KnowledgeBaseService]
})
export class KnowledgeBaseModule {}