import { Injectable, NotFoundException } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { Worker } from './worker';

@Injectable()
export class WorkerService {
  private readonly COLLECTION = 'workers';

  constructor(private readonly firebase: FirebaseService) {}

  private toEntity(id: string, data: any): Worker {
    return { id, ...data, created_at: data.created_at?.toDate?.() ?? data.created_at } as any;
  }

  async create(workerData: Partial<Worker>): Promise<Worker> {
    const payload = { ...workerData, is_active: workerData.is_active ?? true, created_at: new Date() };
    const ref = await this.firebase.collection(this.COLLECTION).add(payload);
    return this.toEntity(ref.id, payload);
  }

  async findAll(includeInactive = false): Promise<Worker[]> {
    let query: any = this.firebase.collection(this.COLLECTION).orderBy('created_at', 'desc');
    if (!includeInactive) query = this.firebase.collection(this.COLLECTION).where('is_active', '==', true);
    const snap = await query.get();
    return snap.docs.map((d: any) => this.toEntity(d.id, d.data()));
  }

  async findOne(id: string): Promise<Worker> {
    const doc = await this.firebase.collection(this.COLLECTION).doc(id).get();
    if (!doc.exists) throw new NotFoundException(`Worker with ID ${id} not found`);
    return this.toEntity(doc.id, doc.data());
  }

  async update(id: string, workerData: Partial<Worker>): Promise<Worker> {
    await this.findOne(id);
    const { id: _id, ...payload } = workerData as any;
    await this.firebase.collection(this.COLLECTION).doc(id).update(payload);
    return this.findOne(id);
  }

  async deactivate(id: string): Promise<Worker> {
    return this.update(id, { is_active: false });
  }

  async activate(id: string): Promise<Worker> {
    return this.update(id, { is_active: true });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.firebase.collection(this.COLLECTION).doc(id).delete();
  }

  async getWorkerEarnings(id: string): Promise<any> {
    const worker = await this.findOne(id);
    const assignSnap = await this.firebase.collection('task_assignments')
      .where('worker_id', '==', id).get();
    const assignments = assignSnap.docs.map(d => d.data());
    const paySnap = await this.firebase.collection('worker_payments')
      .where('worker_id', '==', id).get();
    const payments = paySnap.docs.map(d => d.data());

    const totalEarned = assignments
      .filter((a: any) => a.status === 'COMPLETED')
      .reduce((sum: number, a: any) => sum + Number(a.rate), 0);
    const totalPaid = payments.reduce((sum: number, p: any) => sum + Number(p.amount), 0);

    return { worker, totalEarned, totalPaid, pending: totalEarned - totalPaid,
      completedTasks: assignments.filter((a: any) => a.status === 'COMPLETED').length };
  }
}
