import { Injectable, NotFoundException } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { TailorCustomer } from './tailor-customer';

@Injectable()
export class TailorCustomerService {
  private readonly COLLECTION = 'tailor_customers';

  constructor(private readonly firebase: FirebaseService) {}

  private toEntity(id: string, data: any): TailorCustomer {
    return { id, ...data, created_at: data.created_at?.toDate?.() ?? data.created_at } as any;
  }

  async create(customerData: Partial<TailorCustomer>): Promise<TailorCustomer> {
    const payload = {
      ...customerData,
      created_at: new Date(),
    };
    const ref = await this.firebase.collection(this.COLLECTION).add(payload);
    return this.toEntity(ref.id, payload);
  }

  async findAll(): Promise<TailorCustomer[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .orderBy('created_at', 'desc').get();
    const customers = snap.docs.map(d => this.toEntity(d.id, d.data()));

    // Attach orders for each customer
    for (const customer of customers) {
      const orderSnap = await this.firebase.collection('tailor_orders')
        .where('customer_id', '==', customer.id).get();
      (customer as any).orders = orderSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      const measureSnap = await this.firebase.collection('measurements')
        .where('customer_id', '==', customer.id).get();
      (customer as any).measurements = measureSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    }
    return customers;
  }

  async findOne(id: string): Promise<TailorCustomer> {
    const doc = await this.firebase.collection(this.COLLECTION).doc(id).get();
    if (!doc.exists) throw new NotFoundException(`Customer with ID ${id} not found`);
    return this.toEntity(doc.id, doc.data());
  }

  async search(searchTerm: string): Promise<TailorCustomer[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .orderBy('created_at', 'desc').get();
    const term = searchTerm.toLowerCase();
    return snap.docs
      .map(d => this.toEntity(d.id, d.data()))
      .filter(c => c.name?.toLowerCase().includes(term) || c.phone?.includes(term));
  }

  async update(id: string, customerData: Partial<TailorCustomer>): Promise<TailorCustomer> {
    await this.findOne(id);
    const { id: _id, ...payload } = customerData as any;
    await this.firebase.collection(this.COLLECTION).doc(id).update(payload);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.firebase.collection(this.COLLECTION).doc(id).delete();
  }

  async getCustomerHistory(id: string): Promise<any> {
    const customer = await this.findOne(id);
    const orderSnap = await this.firebase.collection('tailor_orders')
      .where('customer_id', '==', id).get();
    const orders = orderSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    return {
      customer,
      totalOrders: orders.length,
      totalSpent: orders.reduce((sum: number, o: any) => sum + Number(o.total_price), 0),
    };
  }
}
