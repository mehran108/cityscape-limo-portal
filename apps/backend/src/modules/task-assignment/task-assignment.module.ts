import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaskAssignment } from './task-assignment';
import { TaskAssignmentController } from './task-assignment.controller';
import { TaskAssignmentService } from './task-assignment.service';
import { OrderItem } from '../order-item/order-item';
import { Worker } from '../worker/worker';
import { WorkerRate } from '../worker-rate/worker-rate';

@Module({
  imports: [TypeOrmModule.forFeature([TaskAssignment, OrderItem, Worker, WorkerRate])],
  controllers: [TaskAssignmentController],
  providers: [TaskAssignmentService],
  exports: [TaskAssignmentService]
})
export class TaskAssignmentModule {}
