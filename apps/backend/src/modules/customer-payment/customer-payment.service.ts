import { Injectable, NotFoundException } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { CustomerPayment } from './customer-payment';

@Injectable()
export class CustomerPaymentService {
  private readonly COLLECTION = 'customer_payments';

  constructor(private readonly firebase: FirebaseService) {}

  private toEntity(id: string, data: any): CustomerPayment {
    return { id, ...data,
      payment_date: data.payment_date?.toDate?.() ?? data.payment_date,
      created_at: data.created_at?.toDate?.() ?? data.created_at,
    } as any;
  }

  async create(paymentData: Partial<CustomerPayment>): Promise<CustomerPayment> {
    const { order, ...data } = paymentData as any;
    const orderId = order?.id ?? order;
    const orderDoc = await this.firebase.collection('tailor_orders').doc(orderId).get();
    if (!orderDoc.exists) throw new NotFoundException('Order not found');

    const payload = { ...data, order_id: orderId, created_at: new Date() };
    const ref = await this.firebase.collection(this.COLLECTION).add(payload);
    return this.toEntity(ref.id, payload);
  }

  async findAll(): Promise<CustomerPayment[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .orderBy('payment_date', 'desc').get();
    return snap.docs.map(d => this.toEntity(d.id, d.data()));
  }

  async findOne(id: string): Promise<CustomerPayment> {
    const doc = await this.firebase.collection(this.COLLECTION).doc(id).get();
    if (!doc.exists) throw new NotFoundException(`Payment with ID ${id} not found`);
    return this.toEntity(doc.id, doc.data());
  }

  async findByOrder(orderId: string): Promise<CustomerPayment[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .where('order_id', '==', orderId)
      .orderBy('payment_date', 'desc').get();
    return snap.docs.map(d => this.toEntity(d.id, d.data()));
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<CustomerPayment[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .where('payment_date', '>=', startDate)
      .where('payment_date', '<=', endDate)
      .orderBy('payment_date', 'desc').get();
    return snap.docs.map(d => this.toEntity(d.id, d.data()));
  }

  async update(id: string, paymentData: Partial<CustomerPayment>): Promise<CustomerPayment> {
    await this.findOne(id);
    const { id: _id, ...payload } = paymentData as any;
    await this.firebase.collection(this.COLLECTION).doc(id).update(payload);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.firebase.collection(this.COLLECTION).doc(id).delete();
  }

  async getTotalPaidForOrder(orderId: string): Promise<number> {
    const payments = await this.findByOrder(orderId);
    return payments.reduce((sum, p) => sum + Number(p.amount), 0);
  }
}
