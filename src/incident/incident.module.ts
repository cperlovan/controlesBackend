import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Incident } from '../entities/incident.entity';
import { EventLog } from '../entities/event-log.entity';
import { User } from '../entities/user.entity';
import { Asset } from '../asset/entities/asset.entity';
import { ChangeModule } from '../change/change.module';
import { IncidentService } from './incident.service';
import { IncidentController } from './incident.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Incident, EventLog, User, Asset]), forwardRef(() => ChangeModule)],
  providers: [IncidentService],
  controllers: [IncidentController],
  exports: [IncidentService]
})
export class IncidentModule {}
