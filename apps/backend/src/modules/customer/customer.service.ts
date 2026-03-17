import { Injectable } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { Customer } from './customer';

@Injectable()
export class CustomerService {
  private readonly COLLECTION = 'customers';

  constructor(private readonly firebase: FirebaseService) {}

  private toEntity(id: string, data: any): Customer {
    return { id, ...data } as any;
  }

  async create(customerData: Customer): Promise<Customer> {
    const payload = { ...customerData };
    delete (payload as any).id;
    const ref = await this.firebase.collection(this.COLLECTION).add(payload);
    return this.toEntity(ref.id, payload);
  }

  async findAll(): Promise<Customer[]> {
    const snap = await this.firebase.collection(this.COLLECTION).get();
    return snap.docs.map(d => this.toEntity(d.id, d.data()));
  }

  async findOne(id: string): Promise<Customer> {
    const doc = await this.firebase.collection(this.COLLECTION).doc(id).get();
    if (!doc.exists) return null;
    return this.toEntity(doc.id, doc.data());
  }

  async update(id: string, customerData: Customer): Promise<Customer> {
    const { id: _id, ...payload } = customerData as any;
    await this.firebase.collection(this.COLLECTION).doc(id).update(payload);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    // Delete related bookings first
    const bookingsSnap = await this.firebase.collection('bookings')
      .where('customer_id', '==', id).get();
    const batch = this.firebase.getFirestore().batch();
    bookingsSnap.docs.forEach(d => batch.delete(d.ref));
    batch.delete(this.firebase.collection(this.COLLECTION).doc(id));
    await batch.commit();
  }
}
