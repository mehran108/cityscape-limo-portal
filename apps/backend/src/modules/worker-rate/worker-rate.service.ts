import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkerRate } from './worker-rate';
import { Worker } from '../worker/worker';

@Injectable()
export class WorkerRateService {
  constructor(
    @InjectRepository(WorkerRate)
    private readonly rateRepository: Repository<WorkerRate>,
    @InjectRepository(Worker)
    private readonly workerRepository: Repository<Worker>
  ) {}

  async create(rateData: Partial<WorkerRate>): Promise<WorkerRate> {
    const { worker, ...data } = rateData;
    
    const workerEntity = await this.workerRepository.findOne({
      where: { id: (worker as any).id || worker }
    });

    if (!workerEntity) {
      throw new NotFoundException('Worker not found');
    }

    const rate = this.rateRepository.create({
      ...data,
      worker: workerEntity
    });
    
    return await this.rateRepository.save(rate);
  }

  async findAll(): Promise<WorkerRate[]> {
    return await this.rateRepository.find({
      relations: ['worker'],
      order: { created_at: 'DESC' }
    });
  }

  async findOne(id: number): Promise<WorkerRate> {
    const rate = await this.rateRepository.findOne({
      where: { id },
      relations: ['worker']
    });
    
    if (!rate) {
      throw new NotFoundException(`Rate with ID ${id} not found`);
    }
    
    return rate;
  }

  async findByWorker(workerId: number): Promise<WorkerRate[]> {
    return await this.rateRepository.find({
      where: { worker: { id: workerId } },
      relations: ['worker'],
      order: { created_at: 'DESC' }
    });
  }

  async findRate(workerId: number, garmentType: string, taskType: string): Promise<WorkerRate | null> {
    return await this.rateRepository.findOne({
      where: {
        worker: { id: workerId },
        garment_type: garmentType,
        task_type: taskType
      },
      relations: ['worker']
    });
  }

  async update(id: number, rateData: Partial<WorkerRate>): Promise<WorkerRate> {
    const rate = await this.findOne(id);
    Object.assign(rate, rateData);
    return await this.rateRepository.save(rate);
  }

  async remove(id: number): Promise<void> {
    const rate = await this.findOne(id);
    await this.rateRepository.remove(rate);
  }
}
