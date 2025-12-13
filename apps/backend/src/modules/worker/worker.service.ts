import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Worker } from './worker';

@Injectable()
export class WorkerService {
  constructor(
    @InjectRepository(Worker)
    private readonly workerRepository: Repository<Worker>
  ) {}

  async create(workerData: Partial<Worker>): Promise<Worker> {
    const worker = this.workerRepository.create(workerData);
    return await this.workerRepository.save(worker);
  }

  async findAll(includeInactive = false): Promise<Worker[]> {
    const where = includeInactive ? {} : { is_active: true };
    return await this.workerRepository.find({
      where,
      relations: ['rates', 'assignments'],
      order: { created_at: 'DESC' }
    });
  }

  async findOne(id: number): Promise<Worker> {
    const worker = await this.workerRepository.findOne({
      where: { id },
      relations: ['rates', 'assignments', 'payments']
    });
    
    if (!worker) {
      throw new NotFoundException(`Worker with ID ${id} not found`);
    }
    
    return worker;
  }

  async update(id: number, workerData: Partial<Worker>): Promise<Worker> {
    const worker = await this.findOne(id);
    Object.assign(worker, workerData);
    return await this.workerRepository.save(worker);
  }

  async deactivate(id: number): Promise<Worker> {
    return await this.update(id, { is_active: false });
  }

  async activate(id: number): Promise<Worker> {
    return await this.update(id, { is_active: true });
  }

  async remove(id: number): Promise<void> {
    const worker = await this.findOne(id);
    await this.workerRepository.remove(worker);
  }

  async getWorkerEarnings(id: number): Promise<any> {
    const worker = await this.workerRepository
      .createQueryBuilder('worker')
      .leftJoinAndSelect('worker.assignments', 'assignment')
      .leftJoinAndSelect('worker.payments', 'payment')
      .where('worker.id = :id', { id })
      .getOne();

    if (!worker) {
      throw new NotFoundException(`Worker with ID ${id} not found`);
    }

    const totalEarned = worker.assignments
      .filter(a => a.status === 'COMPLETED')
      .reduce((sum, assignment) => sum + Number(assignment.rate), 0);

    const totalPaid = worker.payments
      .reduce((sum, payment) => sum + Number(payment.amount), 0);

    const pending = totalEarned - totalPaid;

    return {
      worker,
      totalEarned,
      totalPaid,
      pending,
      completedTasks: worker.assignments.filter(a => a.status === 'COMPLETED').length
    };
  }
}
