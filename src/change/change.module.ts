import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Change } from '../entities/change.entity';
import { User } from '../entities/user.entity';
import { Incident } from '../entities/incident.entity';
import { IncidentModule } from '../incident/incident.module';
import { ChangeService } from './change.service';
import { ChangeController } from './change.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Change, User, Incident]), forwardRef(() => IncidentModule)],
  providers: [ChangeService],
  controllers: [ChangeController],
  exports: [ChangeService]
})
export class ChangeModule {}
