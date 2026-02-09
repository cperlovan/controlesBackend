import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as nodemailer from 'nodemailer';
import { Task } from '../entities/task.entity';
import { User } from '../entities/user.entity';
import { Change } from '../entities/change.entity';

function translateTaskStatus(status: string): string {
  switch (status) {
    case 'PENDING':
      return 'Pendiente';
    case 'IN_PROGRESS':
      return 'En Progreso';
    case 'COMPLETED':
      return 'Completada';
    case 'CANCELLED':
      return 'Cancelada';
    default:
      return status;
  }
}

@Injectable()
export class TaskService {
  constructor(
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Change)
    private changeRepository: Repository<Change>,
  ) {}

  findAll(): Promise<Task[]> {
    return this.taskRepository.find({ relations: ['assignedTo', 'change'] });
  }

  findOne(id: number): Promise<Task | null> {
    return this.taskRepository.findOne({ where: { id }, relations: ['assignedTo', 'change'] });
  }

  async create(taskData: Partial<Task>, userId?: number | null, changeId?: number | null): Promise<Task> {
    let user: User | null = null;
    let change: Change | null = null;

    if (userId !== undefined && userId !== null) {
      user = await this.userRepository.findOneBy({ id: userId });
      if (!user) throw new Error('User not found');
    }

    if (changeId !== undefined && changeId !== null) {
      change = await this.changeRepository.findOneBy({ id: changeId });
      if (!change) throw new Error('Change not found');
    }

    const task = this.taskRepository.create({ ...taskData, assignedTo: user ?? null, change: change ?? null } as Partial<Task>);
    const savedTask = await this.taskRepository.save(task as any) as Task;

    // Send email notification if assigned to someone
    if (user) {
      const transporter = nodemailer.createTransport({
        host: 'localhost',
        port: 1025,
        secure: false,
      });

      const mailOptions = {
        from: 'noreply@itsm.mppre.gob.ve',
        to: user.email,
        subject: 'Nueva tarea asignada',
        text: `Estimado compañero(a)... se te ha asignado una nueva tarea desde el Sistema de Gestión de Servicios de TIC (ITSM), el nombre de la tarea es: "${savedTask.description}".\n\nDetalles:\n- Área: ${savedTask.area}\n- Estado: ${translateTaskStatus(savedTask.status)}\n- Fecha de inicio: ${savedTask.startDate}\n- Fecha de fin: ${savedTask.endDate}\n- Cambio relacionado: ${change ? change.title : 'Ninguno'}\n \nPor favor, revisa el sistema para más información. \nRecuerda al concluir cerrar la tarea \n\nSaludos cordiales,\nEquipo de Gestión de Servicios de la OTIC`,
      };

      try {
        await transporter.sendMail(mailOptions);
      } catch (error) {
        console.error('Error sending task assignment email:', error);
      }
    }

    return savedTask;
  }

  async update(id: number, taskData: Partial<Task>): Promise<Task> {
    await this.taskRepository.update(id, taskData);
    return this.findOne(id).then(t => t!);
  }

  async delete(id: number): Promise<void> {
    await this.taskRepository.softRemove({ id } as any);
  }
}