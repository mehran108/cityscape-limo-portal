import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { TaskType } from './task-type';

@Injectable()
export class TaskTypeService {
  private readonly COLLECTION = 'task_types';

  constructor(private readonly firebase: FirebaseService) {}

  private toEntity(id: string, data: any): TaskType {
    return { id, ...data } as any;
  }

  async create(taskTypeData: Partial<TaskType>): Promise<TaskType> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .where('name', '==', taskTypeData.name).limit(1).get();
    if (!snap.empty) throw new ConflictException(`Task type '${taskTypeData.name}' already exists`);

    const ref = await this.firebase.collection(this.COLLECTION).add(taskTypeData);
    return this.toEntity(ref.id, taskTypeData);
  }

  async findAll(): Promise<TaskType[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .orderBy('garment_type').get();
    return snap.docs.map(d => this.toEntity(d.id, d.data()));
  }

  async findOne(id: string): Promise<TaskType> {
    const doc = await this.firebase.collection(this.COLLECTION).doc(id).get();
    if (!doc.exists) throw new NotFoundException(`Task type with ID ${id} not found`);
    return this.toEntity(doc.id, doc.data());
  }

  async findByGarmentType(garmentType: string): Promise<TaskType[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .where('garment_type', '==', garmentType).orderBy('name').get();
    return snap.docs.map(d => this.toEntity(d.id, d.data()));
  }

  async update(id: string, taskTypeData: Partial<TaskType>): Promise<TaskType> {
    await this.findOne(id);
    const { id: _id, ...payload } = taskTypeData as any;
    await this.firebase.collection(this.COLLECTION).doc(id).update(payload);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.firebase.collection(this.COLLECTION).doc(id).delete();
  }
}
