import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { WorkerPayment } from './worker-payment';

@Injectable()
export class WorkerPaymentService {
  private readonly COLLECTION = 'worker_payments';

  constructor(private readonly firebase: FirebaseService) {}

  private toEntity(id: string, data: any): WorkerPayment {
    return { id, ...data,
      payment_date: data.payment_date?.toDate?.() ?? data.payment_date,
      created_at: data.created_at?.toDate?.() ?? data.created_at,
    } as any;
  }

  async create(paymentData: Partial<WorkerPayment>): Promise<WorkerPayment> {
    const { worker, amount, ...data } = paymentData as any;
    const workerId = worker?.id ?? worker;

    const workerDoc = await this.firebase.collection('workers').doc(workerId).get();
    if (!workerDoc.exists) throw new NotFoundException('Worker not found');

    // Calculate pending earnings
    const assignSnap = await this.firebase.collection('task_assignments')
      .where('worker_id', '==', workerId).where('status', '==', 'COMPLETED').get();
    const totalEarned = assignSnap.docs.reduce((sum, d) => sum + Number(d.data().rate), 0);

    const paidSnap = await this.firebase.collection(this.COLLECTION)
      .where('worker_id', '==', workerId).get();
    const totalPaid = paidSnap.docs.reduce((sum, d) => sum + Number(d.data().amount), 0);
    const pending = totalEarned - totalPaid;

    if (Number(amount) > pending) {
      throw new BadRequestException(
        `Payment amount ₨${amount} exceeds unpaid earnings of ₨${pending}`);
    }
    if (Number(amount) <= 0) {
      throw new BadRequestException('Payment amount must be greater than zero');
    }

    const payload = { ...data, amount, worker_id: workerId, created_at: new Date() };
    const ref = await this.firebase.collection(this.COLLECTION).add(payload);
    return this.toEntity(ref.id, payload);
  }

  async findAll(): Promise<WorkerPayment[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .orderBy('payment_date', 'desc').get();
    return snap.docs.map(d => this.toEntity(d.id, d.data()));
  }

  async findOne(id: string): Promise<WorkerPayment> {
    const doc = await this.firebase.collection(this.COLLECTION).doc(id).get();
    if (!doc.exists) throw new NotFoundException(`Payment with ID ${id} not found`);
    return this.toEntity(doc.id, doc.data());
  }

  async findByWorker(workerId: string): Promise<WorkerPayment[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .where('worker_id', '==', workerId)
      .orderBy('payment_date', 'desc').get();
    return snap.docs.map(d => this.toEntity(d.id, d.data()));
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<WorkerPayment[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .where('payment_date', '>=', startDate)
      .where('payment_date', '<=', endDate)
      .orderBy('payment_date', 'desc').get();
    return snap.docs.map(d => this.toEntity(d.id, d.data()));
  }

  async update(id: string, paymentData: Partial<WorkerPayment>): Promise<WorkerPayment> {
    await this.findOne(id);
    const { id: _id, ...payload } = paymentData as any;
    await this.firebase.collection(this.COLLECTION).doc(id).update(payload);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.firebase.collection(this.COLLECTION).doc(id).delete();
  }

  async getTotalPaidToWorker(workerId: string): Promise<number> {
    const payments = await this.findByWorker(workerId);
    return payments.reduce((sum, p) => sum + Number(p.amount), 0);
  }
}
