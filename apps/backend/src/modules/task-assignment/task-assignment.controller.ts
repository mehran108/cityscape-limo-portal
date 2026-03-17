import { Controller, Get, Post, Put, Delete, Param, Body, Patch } from '@nestjs/common';
import { TaskAssignmentService } from './task-assignment.service';
import { TaskAssignment, TaskStatus } from './task-assignment';

@Controller('task-assignments')
export class TaskAssignmentController {
  constructor(private readonly assignmentService: TaskAssignmentService) {}

  @Post()
  create(@Body() assignmentData: Partial<TaskAssignment>): Promise<TaskAssignment> {
    return this.assignmentService.create(assignmentData);
  }

  @Get()
  findAll(): Promise<TaskAssignment[]> {
    return this.assignmentService.findAll();
  }

  @Get('worker/:workerId')
  findByWorker(@Param('workerId') workerId: string): Promise<TaskAssignment[]> {
    return this.assignmentService.findByWorker(workerId);
  }

  @Get('worker/:workerId/pending')
  getWorkerPendingTasks(@Param('workerId') workerId: string): Promise<TaskAssignment[]> {
    return this.assignmentService.getWorkerPendingTasks(workerId);
  }

  @Get('order-item/:orderItemId')
  findByOrderItem(@Param('orderItemId') orderItemId: string): Promise<TaskAssignment[]> {
    return this.assignmentService.findByOrderItem(orderItemId);
  }

  @Get('status/:status')
  findByStatus(@Param('status') status: TaskStatus): Promise<TaskAssignment[]> {
    return this.assignmentService.findByStatus(status);
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<TaskAssignment> {
    return this.assignmentService.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() assignmentData: Partial<TaskAssignment>
  ): Promise<TaskAssignment> {
    return this.assignmentService.update(id, assignmentData);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: TaskStatus
  ): Promise<TaskAssignment> {
    return this.assignmentService.updateStatus(id, status);
  }

  @Patch(':id/complete')
  markCompleted(@Param('id') id: string): Promise<TaskAssignment> {
    return this.assignmentService.markCompleted(id);
  }

  @Patch(':id/in-progress')
  markInProgress(@Param('id') id: string): Promise<TaskAssignment> {
    return this.assignmentService.markInProgress(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.assignmentService.remove(id);
  }
}


