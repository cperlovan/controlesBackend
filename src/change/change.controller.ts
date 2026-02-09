import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Req, HttpException, HttpStatus, Res } from '@nestjs/common';
import type { Response } from 'express';
import { ChangeService } from './change.service';
import { Change } from '../entities/change.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UserRole } from '../entities/user.entity';
import PDFDocument from 'pdfkit';
import * as path from 'path';

const translateRole = (role: string): string => {
  switch (role) {
    case 'SERVICE_DESK':
      return 'Soporte Técnico';
    case 'TECHNICAL_SPECIALIST':
      return 'Especialista Técnico';
    case 'CAB':
      return 'Comité Asesor de Cambios';
    case 'INCIDENT_MANAGER':
      return 'Gerente de Incidentes';
    default:
      return role;
  }
};

const translateStatus = (status: string): string => {
  switch (status) {
    // Changes
    case 'DRAFT':
      return 'Borrador';
    case 'APPROVED':
      return 'Aprobado';
    case 'ROLLED_BACK':
      return 'Revertido';
    // Common
    case 'IN_PROGRESS':
      return 'En Progreso';
    case 'COMPLETED':
      return 'Completado';
    case 'FAILED':
      return 'Fallido';
    // Problems and Incidents
    case 'OPEN':
      return 'Abierto';
    case 'UNDER_INVESTIGATION':
      return 'Bajo Investigación';
    case 'KNOWN_ERROR':
      return 'Error Conocido';
    case 'RESOLVED':
      return 'Resuelto';
    case 'CLOSED':
      return 'Cerrado';
    // Tasks
    case 'PENDING':
      return 'Pendiente';
    default:
      return status;
  }
};

@Controller('change')
@UseGuards(JwtAuthGuard)
export class ChangeController {
  constructor(private readonly changeService: ChangeService) {}

  @Get()
  findAll(): Promise<Change[]> {
    return this.changeService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<Change | null> {
    return this.changeService.findOne(+id);
  }

  @Post()
  create(@Body() body: { change: Partial<Change>; userId: number }): Promise<Change> {
    return this.changeService.create(body.change, body.userId);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() change: Partial<Change>): Promise<Change> {
    return this.changeService.update(+id, change);
  }

  @Delete(':id')
  delete(@Param('id') id: string): Promise<void> {
    return this.changeService.delete(+id);
  }

  @Post(':id/approve')
  approve(@Param('id') id: string, @Body() body: { userId: number }, @Req() req: any): Promise<Change> {
    const currentUser = req.user;
    if (currentUser.role !== UserRole.CAB && currentUser.role !== UserRole.INCIDENT_MANAGER) {
      throw new HttpException('No tienes permisos para aprobar cambios. Solo CAB o Gerente de Incidentes pueden hacerlo.', HttpStatus.UNAUTHORIZED);
    }
    return this.changeService.approve(+id, body.userId);
  }

  @Post(':id/fail')
  fail(@Param('id') id: string, @Body() body: { userId: number }, @Req() req: any): Promise<Change> {
    const currentUser = req.user;
    if (currentUser.role !== UserRole.CAB && currentUser.role !== UserRole.INCIDENT_MANAGER) {
      throw new HttpException('No tienes permisos para marcar cambios como fallidos. Solo CAB o Gerente de Incidentes pueden hacerlo.', HttpStatus.UNAUTHORIZED);
    }
    return this.changeService.fail(+id, body.userId);
  }

  @Get(':id/report/pdf')
  async generateReport(@Param('id') id: string, @Res() res: Response): Promise<void> {
    const change = await this.changeService.findOne(+id);
    if (!change) {
      throw new HttpException('Change not found', HttpStatus.NOT_FOUND);
    }

    const doc = new PDFDocument();
    

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=cambio-${change.id}-reporte.pdf`);

    doc.pipe(res);

    // Header image - full width, no margins
    const headerPath = path.join(__dirname, '../../../frontend/public/institucional2.png');
    doc.image(headerPath, 40, 10, { width: doc.page.width });
    doc.moveDown(4);

    // Title
    doc.font('Helvetica-Bold').fontSize(16).text('REPORTE DE CAMBIO', { align: 'center' });
    doc.moveDown(0.5);

    // Horizontal line
    doc.moveTo(50, doc.y).lineTo(doc.page.width - 50, doc.y).stroke();
    doc.moveDown();

    // Basic info
    doc.font('Helvetica-Bold').fontSize(12).text('CONTROL DE CAMBIO:', { underline: true });
    doc.font('Helvetica').fontSize(10);
    doc.text(`Cambio ID: ${change.id}`);
    doc.text(`Fecha del Reporte: ${new Date().toLocaleDateString('es-ES', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })}`);
    doc.text(`Título: ${change.title}`);
    doc.text(`Estado: ${translateStatus(change.status)}`);
    doc.text(`Creado por: ${change.createdBy?.name || 'Desconocido'}`);
    if (change.approvedBy?.name) {
      doc.text(`Aprobado por: ${change.approvedBy.name}`);
    }
    doc.text(`Fecha de creación: ${change.createdAt.toLocaleDateString()}`);
    doc.text(`Ventana de tiempo: ${change.timeWindowStart} - ${change.timeWindowEnd}`);
    if (change.justification) {
      doc.text(`Justificación: ${change.justification}`);
    }
    doc.moveDown();

    // Related Incident
    if (change.relatedIncident) {
      doc.font('Helvetica-Bold').fontSize(12).text('INCIDENTE RELACIONADO:', { underline: true });
      doc.font('Helvetica').fontSize(10);
      doc.text(`ID: ${change.relatedIncident.id}`);
      doc.text(`Título: ${change.relatedIncident.title}`);
      doc.text(`Estado: ${translateStatus(change.relatedIncident.status)}`);
      doc.text(`Asignado a: ${change.relatedIncident.assignedTo?.name || 'No asignado'}`);
      doc.moveDown();
    }

    // Related Problem
    if (change.relatedProblem) {
      doc.font('Helvetica-Bold').fontSize(12).text('PROBLEMA RELACIONADO:', { underline: true });
      doc.font('Helvetica').fontSize(10);
      doc.text(`ID: ${change.relatedProblem.id}`);
      doc.text(`Título: ${change.relatedProblem.title}`);
      doc.text(`Estado: ${translateStatus(change.relatedProblem.status)}`);
      doc.text(`Creado por: ${change.relatedProblem.createdBy?.name || 'Desconocido'}`);
      doc.moveDown();
    }

    // Related Tasks
    if (change.tasks && change.tasks.length > 0) {
      doc.font('Helvetica-Bold').fontSize(12).text('TAREAS RELACIONADAS:', { underline: true });
      doc.font('Helvetica').fontSize(10);
      change.tasks.forEach((task, index) => {
        doc.text(`${index + 1}. ${task.description}`);
        doc.text(`   Estado: ${translateStatus(task.status)}`);
        doc.text(`   Asignado a: ${task.assignedTo?.name || 'No asignado'}`);
        doc.text(`   Área: ${task.area}`);
        doc.moveDown(0.5);
      });
    }

    // Participants
    doc.font('Helvetica-Bold').fontSize(12).text('PARTICIPANTES:', { underline: true });
    doc.font('Helvetica').fontSize(10);
    const participants = new Map<string, string>();
    if (change.createdBy?.name) participants.set(change.createdBy.name, translateRole(change.createdBy.role));
    if (change.approvedBy?.name) participants.set(change.approvedBy.name, translateRole(change.approvedBy.role));
    if (change.relatedIncident?.assignedTo?.name) participants.set(change.relatedIncident.assignedTo.name, translateRole(change.relatedIncident.assignedTo.role));
    if (change.relatedProblem?.createdBy?.name) participants.set(change.relatedProblem.createdBy.name, translateRole(change.relatedProblem.createdBy.role));
    if (change.tasks) {
      change.tasks.forEach(task => {
        if (task.assignedTo?.name) participants.set(task.assignedTo.name, translateRole(task.assignedTo.role));
      });
    }
    Array.from(participants.entries()).forEach(([name, role]) => {
      doc.text(`- ${name} (${role})`);
    });

    // Footer image - full width, no margins
    // doc.moveDown(1);
    // const footerPath = path.join(__dirname, '../../../frontend/public/pie.png');
    // doc.image(footerPath, 0, doc.y, { width: doc.page.width });

    doc.end();
  }
}
