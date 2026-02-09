import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { User } from './entities/user.entity';
import { Proxmox } from './entities/proxmox.entity';
import { Incident } from './entities/incident.entity';
import { EventLog } from './entities/event-log.entity';
import { KnowledgeBase } from './entities/knowledge-base.entity';
import { Change } from './entities/change.entity';
import { Problem } from './entities/problem.entity';
import { Asset } from './asset/entities/asset.entity';
import { Task } from './entities/task.entity';
import { UserModule } from './user/user.module';
import { IncidentModule } from './incident/incident.module';
import { ChangeModule } from './change/change.module';
import { ProblemModule } from './problem/problem.module';
import { TaskModule } from './task/task.module';
import { KnowledgeBaseModule } from './knowledge-base/knowledge-base.module';
import { AuthModule } from './auth/auth.module';
import { AssetModule } from './asset/asset.module';
import { ProxmoxModule } from './proxmox/proxmox.module';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';


@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'usercontrol',
      password: '1t5mC0ntr0l5!..',
      database: 'controles',
      entities: [User, Incident, EventLog, KnowledgeBase, Change, Problem, Task, Asset, Proxmox],
      synchronize: false,
    }),
    ThrottlerModule.forRoot([{
      ttl: 60000, // Tiempo: 1 minuto
      limit: 100, // Límite: 100 peticiones por IP cada minuto
    }]),
    UserModule,
    IncidentModule,
    ChangeModule,
    ProblemModule,
    TaskModule,
    KnowledgeBaseModule,
    AuthModule,
    AssetModule,
    ProxmoxModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
