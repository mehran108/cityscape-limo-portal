import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TaskAssignment, TaskStatus } from './task-assignment';
import { OrderItem } from '../order-item/order-item';
import { Worker } from '../worker/worker';
import { WorkerRate } from '../worker-rate/worker-rate';

@Injectable()
export class TaskAssignmentService {
  constructor(
    @InjectRepository(TaskAssignment)
    private readonly assignmentRepository: Repository<TaskAssignment>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
    @InjectRepository(Worker)
    private readonly workerRepository: Repository<Worker>,
    @InjectRepository(WorkerRate)
    private readonly rateRepository: Repository<WorkerRate>
  ) {}

  async create(assignmentData: Partial<TaskAssignment>): Promise<TaskAssignment> {
    const { order_item, worker, task_type, ...data } = assignmentData as any;
    
    const orderItemEntity = await this.orderItemRepository.findOne({
      where: { id: order_item?.id || order_item }
    });

    if (!orderItemEntity) {
      throw new NotFoundException('Order item not found');
    }

    const workerEntity = await this.workerRepository.findOne({
      where: { id: worker?.id || worker }
    });

    if (!workerEntity) {
      throw new NotFoundException('Worker not found');
    }

    // Find the rate for this worker, garment type, and task type
    const rate = await this.rateRepository.findOne({
      where: {
        worker: { id: workerEntity.id },
        garment_type: orderItemEntity.garment_type,
        task_type: task_type
      }
    });

    if (!rate) {
      throw new BadRequestException(
        `No rate found for worker ${workerEntity.name} for ${task_type} on ${orderItemEntity.garment_type}`
      );
    }

    // Create assignment with rate snapshot
    const newAssignment = {
      ...data,
      order_item: orderItemEntity,
      worker: workerEntity,
      task_type: task_type,
      rate: rate.rate_amount // Snapshot the rate
    };
    
    return await this.assignmentRepository.save(newAssignment);
  }

  async findAll(): Promise<TaskAssignment[]> {
    return await this.assignmentRepository.find({
      relations: ['order_item', 'order_item.order', 'order_item.order.customer', 'worker'],
      order: { assigned_at: 'DESC' }
    });
  }

  async findOne(id: number): Promise<TaskAssignment> {
    const assignment = await this.assignmentRepository.findOne({
      where: { id },
      relations: ['order_item', 'order_item.order', 'order_item.order.customer', 'worker']
    });
    
    if (!assignment) {
      throw new NotFoundException(`Task assignment with ID ${id} not found`);
    }
    
    return assignment;
  }

  async findByWorker(workerId: number): Promise<TaskAssignment[]> {
    return await this.assignmentRepository.find({
      where: { worker: { id: workerId } },
      relations: ['order_item', 'order_item.order', 'order_item.order.customer'],
      order: { assigned_at: 'DESC' }
    });
  }

  async findByOrderItem(orderItemId: number): Promise<TaskAssignment[]> {
    return await this.assignmentRepository.find({
      where: { order_item: { id: orderItemId } },
      relations: ['worker', 'order_item'],
      order: { assigned_at: 'DESC' }
    });
  }

  async findByStatus(status: TaskStatus): Promise<TaskAssignment[]> {
    return await this.assignmentRepository.find({
      where: { status },
      relations: ['order_item', 'order_item.order', 'order_item.order.customer', 'worker'],
      order: { assigned_at: 'DESC' }
    });
  }

  async update(id: number, assignmentData: Partial<TaskAssignment>): Promise<TaskAssignment> {
    const assignment = await this.findOne(id);
    
    // Don't allow rate updates
    delete assignmentData['rate'];
    
    Object.assign(assignment, assignmentData);
    return await this.assignmentRepository.save(assignment);
  }

  async updateStatus(id: number, status: TaskStatus): Promise<TaskAssignment> {
    const validStatuses = Object.values(TaskStatus);
    if (!validStatuses.includes(status)) {
      throw new BadRequestException(
        `Invalid status '${status}'. Must be one of: ${validStatuses.join(', ')}`
      );
    }

    const assignment = await this.findOne(id);
    
    // Validate status transitions
    if (assignment.status === TaskStatus.COMPLETED) {
      throw new BadRequestException('Cannot change status of a completed task');
    }
    
    assignment.status = status;
    
    if (status === TaskStatus.COMPLETED) {
      assignment.completed_at = new Date();
    }
    
    return await this.assignmentRepository.save(assignment);
  }

  async markCompleted(id: number): Promise<TaskAssignment> {
    return await this.updateStatus(id, TaskStatus.COMPLETED);
  }

  async markInProgress(id: number): Promise<TaskAssignment> {
    return await this.updateStatus(id, TaskStatus.IN_PROGRESS);
  }

  async remove(id: number): Promise<void> {
    const assignment = await this.findOne(id);
    await this.assignmentRepository.remove(assignment);
  }

  async getWorkerPendingTasks(workerId: number): Promise<TaskAssignment[]> {
    return await this.assignmentRepository.find({
      where: [
        { worker: { id: workerId }, status: TaskStatus.ASSIGNED },
        { worker: { id: workerId }, status: TaskStatus.IN_PROGRESS }
      ],
      relations: ['order_item', 'order_item.order', 'order_item.order.customer'],
      order: { assigned_at: 'ASC' }
    });
  }
}
