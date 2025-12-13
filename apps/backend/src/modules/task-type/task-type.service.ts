import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TaskType } from './task-type';

@Injectable()
export class TaskTypeService {
  constructor(
    @InjectRepository(TaskType)
    private readonly taskTypeRepository: Repository<TaskType>
  ) {}

  async create(taskTypeData: Partial<TaskType>): Promise<TaskType> {
    // Check for duplicate
    const existing = await this.taskTypeRepository.findOne({
      where: { name: taskTypeData.name }
    });

    if (existing) {
      throw new ConflictException(`Task type '${taskTypeData.name}' already exists`);
    }

    const taskType = this.taskTypeRepository.create(taskTypeData);
    return await this.taskTypeRepository.save(taskType);
  }

  async findAll(): Promise<TaskType[]> {
    return await this.taskTypeRepository.find({
      order: { garment_type: 'ASC', name: 'ASC' }
    });
  }

  async findOne(id: number): Promise<TaskType> {
    const taskType = await this.taskTypeRepository.findOne({
      where: { id }
    });
    
    if (!taskType) {
      throw new NotFoundException(`Task type with ID ${id} not found`);
    }
    
    return taskType;
  }

  async findByGarmentType(garmentType: string): Promise<TaskType[]> {
    return await this.taskTypeRepository.find({
      where: { garment_type: garmentType },
      order: { name: 'ASC' }
    });
  }

  async update(id: number, taskTypeData: Partial<TaskType>): Promise<TaskType> {
    const taskType = await this.findOne(id);
    Object.assign(taskType, taskTypeData);
    return await this.taskTypeRepository.save(taskType);
  }

  async remove(id: number): Promise<void> {
    const taskType = await this.findOne(id);
    await this.taskTypeRepository.remove(taskType);
  }
}
