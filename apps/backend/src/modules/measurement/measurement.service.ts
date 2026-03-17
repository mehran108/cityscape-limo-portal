import { Injectable, NotFoundException } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { Measurement } from './measurement';

@Injectable()
export class MeasurementService {
  private readonly COLLECTION = 'measurements';

  constructor(private readonly firebase: FirebaseService) {}

  private toEntity(id: string, data: any): Measurement {
    return { id, ...data, created_at: data.created_at?.toDate?.() ?? data.created_at } as any;
  }

  async create(measurementData: Partial<Measurement>): Promise<Measurement> {
    const { customer, ...data } = measurementData as any;
    const customerId = customer?.id ?? customer;

    const custDoc = await this.firebase.collection('tailor_customers').doc(customerId).get();
    if (!custDoc.exists) throw new NotFoundException('Customer not found');

    const payload = { ...data, customer_id: customerId, created_at: new Date() };
    const ref = await this.firebase.collection(this.COLLECTION).add(payload);
    return this.toEntity(ref.id, payload);
  }

  async findAll(): Promise<Measurement[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .orderBy('created_at', 'desc').get();
    return snap.docs.map(d => this.toEntity(d.id, d.data()));
  }

  async findOne(id: string): Promise<Measurement> {
    const doc = await this.firebase.collection(this.COLLECTION).doc(id).get();
    if (!doc.exists) throw new NotFoundException(`Measurement with ID ${id} not found`);
    return this.toEntity(doc.id, doc.data());
  }

  async findByCustomer(customerId: string): Promise<Measurement[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .where('customer_id', '==', customerId)
      .orderBy('created_at', 'desc').get();
    return snap.docs.map(d => this.toEntity(d.id, d.data()));
  }

  async findByCustomerAndGarment(customerId: string, garmentType: string): Promise<Measurement[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .where('customer_id', '==', customerId)
      .where('garment_type', '==', garmentType)
      .orderBy('created_at', 'desc').get();
    return snap.docs.map(d => this.toEntity(d.id, d.data()));
  }

  async update(id: string, measurementData: Partial<Measurement>): Promise<Measurement> {
    await this.findOne(id);
    const { id: _id, ...payload } = measurementData as any;
    await this.firebase.collection(this.COLLECTION).doc(id).update(payload);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.firebase.collection(this.COLLECTION).doc(id).delete();
  }
}
