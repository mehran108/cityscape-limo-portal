import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { TaskAssignment, TaskStatus } from './task-assignment';

@Injectable()
export class TaskAssignmentService {
  private readonly COLLECTION = 'task_assignments';

  constructor(private readonly firebase: FirebaseService) {}

  private toEntity(id: string, data: any): TaskAssignment {
    return { id, ...data,
      assigned_at: data.assigned_at?.toDate?.() ?? data.assigned_at,
      completed_at: data.completed_at?.toDate?.() ?? data.completed_at,
    } as any;
  }

  private async populateMany(assignments: TaskAssignment[]): Promise<any[]> {
    if (assignments.length === 0) return [];

    const workerIds = [...new Set(assignments.map((a: any) => a.worker_id).filter(Boolean))];
    const orderItemIds = [...new Set(assignments.map((a: any) => a.order_item_id).filter(Boolean))];

    const [workerDocs, orderItemDocs] = await Promise.all([
      Promise.all(workerIds.map(id => this.firebase.collection('workers').doc(id as string).get())),
      Promise.all(orderItemIds.map(id => this.firebase.collection('order_items').doc(id as string).get())),
    ]);

    const workerMap: Record<string, any> = {};
    workerDocs.forEach(d => { if (d.exists) workerMap[d.id] = { id: d.id, ...d.data() }; });

    const orderItemMap: Record<string, any> = {};
    orderItemDocs.forEach(d => { if (d.exists) orderItemMap[d.id] = { id: d.id, ...d.data() }; });

    const orderIds = [...new Set(Object.values(orderItemMap).map((i: any) => i.order_id).filter(Boolean))];
    const orderDocs = await Promise.all(
      orderIds.map(id => this.firebase.collection('tailor_orders').doc(id as string).get())
    );
    const orderMap: Record<string, any> = {};
    orderDocs.forEach(d => { if (d.exists) orderMap[d.id] = { id: d.id, ...d.data() }; });

    return assignments.map((a: any) => {
      const orderItem = orderItemMap[a.order_item_id] ?? null;
      return {
        ...a,
        worker: workerMap[a.worker_id] ?? null,
        order_item: orderItem ? { ...orderItem, order: orderMap[orderItem.order_id] ?? null } : null,
      };
    });
  }

  async create(assignmentData: Partial<TaskAssignment>): Promise<TaskAssignment> {
    const { order_item, worker, task_type, ...data } = assignmentData as any;
    const orderItemId = order_item?.id ?? order_item;
    const workerId = worker?.id ?? worker;

    const itemDoc = await this.firebase.collection('order_items').doc(orderItemId).get();
    if (!itemDoc.exists) throw new NotFoundException('Order item not found');
    const itemData = itemDoc.data() as any;

    const workerDoc = await this.firebase.collection('workers').doc(workerId).get();
    if (!workerDoc.exists) throw new NotFoundException('Worker not found');
    const workerData = workerDoc.data() as any;

    const rateSnap = await this.firebase.collection('worker_rates')
      .where('worker_id', '==', workerId)
      .where('garment_type', '==', itemData.garment_type)
      .where('task_type', '==', task_type)
      .limit(1).get();

    if (rateSnap.empty) {
      throw new BadRequestException(
        `No rate found for worker ${workerData.name} for ${task_type} on ${itemData.garment_type}`);
    }

    const rateAmount = rateSnap.docs[0].data().rate_amount;
    const payload = {
      ...data, order_item_id: orderItemId, worker_id: workerId, task_type,
      rate: rateAmount, status: TaskStatus.ASSIGNED, assigned_at: new Date(), completed_at: null,
    };
    const ref = await this.firebase.collection(this.COLLECTION).add(payload);
    return this.toEntity(ref.id, payload);
  }

  async findAll(): Promise<any[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .orderBy('assigned_at', 'desc').get();
    const tasks = snap.docs.map(d => this.toEntity(d.id, d.data()));
    return this.populateMany(tasks);
  }

  async findOne(id: string): Promise<TaskAssignment> {
    const doc = await this.firebase.collection(this.COLLECTION).doc(id).get();
    if (!doc.exists) throw new NotFoundException(`Task assignment with ID ${id} not found`);
    return this.toEntity(doc.id, doc.data());
  }

  async findByWorker(workerId: string): Promise<any[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .where('worker_id', '==', workerId).orderBy('assigned_at', 'desc').get();
    const tasks = snap.docs.map(d => this.toEntity(d.id, d.data()));
    return this.populateMany(tasks);
  }

  async findByOrderItem(orderItemId: string): Promise<any[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .where('order_item_id', '==', orderItemId).orderBy('assigned_at', 'desc').get();
    const tasks = snap.docs.map(d => this.toEntity(d.id, d.data()));
    return this.populateMany(tasks);
  }

  async findByStatus(status: TaskStatus): Promise<any[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .where('status', '==', status).orderBy('assigned_at', 'desc').get();
    const tasks = snap.docs.map(d => this.toEntity(d.id, d.data()));
    return this.populateMany(tasks);
  }

  async update(id: string, assignmentData: Partial<TaskAssignment>): Promise<TaskAssignment> {
    await this.findOne(id);
    const { id: _id, rate: _r, ...payload } = assignmentData as any;
    await this.firebase.collection(this.COLLECTION).doc(id).update(payload);
    return this.findOne(id);
  }

  async updateStatus(id: string, status: TaskStatus): Promise<TaskAssignment> {
    await this.findOne(id);
    const update: any = { status };
    if (status === TaskStatus.COMPLETED) update.completed_at = new Date();
    await this.firebase.collection(this.COLLECTION).doc(id).update(update);
    return this.findOne(id);
  }

  async markCompleted(id: string): Promise<TaskAssignment> {
    return this.updateStatus(id, TaskStatus.COMPLETED);
  }

  async markInProgress(id: string): Promise<TaskAssignment> {
    return this.updateStatus(id, TaskStatus.IN_PROGRESS);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.firebase.collection(this.COLLECTION).doc(id).delete();
  }

  async getWorkerPendingTasks(workerId: string): Promise<any[]> {
    const [assignedSnap, inProgressSnap] = await Promise.all([
      this.firebase.collection(this.COLLECTION)
        .where('worker_id', '==', workerId).where('status', '==', TaskStatus.ASSIGNED).get(),
      this.firebase.collection(this.COLLECTION)
        .where('worker_id', '==', workerId).where('status', '==', TaskStatus.IN_PROGRESS).get(),
    ]);
    const tasks = [
      ...assignedSnap.docs.map(d => this.toEntity(d.id, d.data())),
      ...inProgressSnap.docs.map(d => this.toEntity(d.id, d.data())),
    ];
    return this.populateMany(tasks);
  }
}
