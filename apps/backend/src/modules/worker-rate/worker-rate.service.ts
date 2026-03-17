import { Injectable, NotFoundException } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { WorkerRate } from './worker-rate';

@Injectable()
export class WorkerRateService {
  private readonly COLLECTION = 'worker_rates';

  constructor(private readonly firebase: FirebaseService) {}

  private toEntity(id: string, data: any): WorkerRate {
    return { id, ...data, created_at: data.created_at?.toDate?.() ?? data.created_at } as any;
  }

  async create(rateData: Partial<WorkerRate>): Promise<WorkerRate> {
    const { worker, ...data } = rateData as any;
    const workerId = worker?.id ?? worker;
    const workerDoc = await this.firebase.collection('workers').doc(workerId).get();
    if (!workerDoc.exists) throw new NotFoundException('Worker not found');

    const payload = { ...data, worker_id: workerId, created_at: new Date() };
    const ref = await this.firebase.collection(this.COLLECTION).add(payload);
    return this.toEntity(ref.id, payload);
  }

  async findAll(): Promise<WorkerRate[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .orderBy('created_at', 'desc').get();
    return snap.docs.map(d => this.toEntity(d.id, d.data()));
  }

  async findOne(id: string): Promise<WorkerRate> {
    const doc = await this.firebase.collection(this.COLLECTION).doc(id).get();
    if (!doc.exists) throw new NotFoundException(`Rate with ID ${id} not found`);
    return this.toEntity(doc.id, doc.data());
  }

  async findByWorker(workerId: string): Promise<WorkerRate[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .where('worker_id', '==', workerId)
      .orderBy('created_at', 'desc').get();
    return snap.docs.map(d => this.toEntity(d.id, d.data()));
  }

  async findRate(workerId: string, garmentType: string, taskType: string): Promise<WorkerRate | null> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .where('worker_id', '==', workerId)
      .where('garment_type', '==', garmentType)
      .where('task_type', '==', taskType)
      .limit(1).get();
    if (snap.empty) return null;
    const doc = snap.docs[0];
    return this.toEntity(doc.id, doc.data());
  }

  async update(id: string, rateData: Partial<WorkerRate>): Promise<WorkerRate> {
    await this.findOne(id);
    const { id: _id, ...payload } = rateData as any;
    await this.firebase.collection(this.COLLECTION).doc(id).update(payload);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.firebase.collection(this.COLLECTION).doc(id).delete();
  }
}
