import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Problem } from '../entities/problem.entity';
import { User } from '../entities/user.entity';
import { Incident } from '../entities/incident.entity';
import { Asset } from '../asset/entities/asset.entity';
import { ProblemService } from './problem.service';
import { ProblemController } from './problem.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Problem, User, Incident, Asset])],
  providers: [ProblemService],
  controllers: [ProblemController]
})
export class ProblemModule {}
