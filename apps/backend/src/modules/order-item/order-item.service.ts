import { Injectable, NotFoundException } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { OrderItem } from './order-item';

@Injectable()
export class OrderItemService {
  private readonly COLLECTION = 'order_items';

  constructor(private readonly firebase: FirebaseService) {}

  private toEntity(id: string, data: any): OrderItem {
    return { id, ...data } as any;
  }

  async create(itemData: Partial<OrderItem>): Promise<OrderItem> {
    const { order, measurement, ...data } = itemData as any;
    const orderId = order?.id ?? order;
    const orderDoc = await this.firebase.collection('tailor_orders').doc(orderId).get();
    if (!orderDoc.exists) throw new NotFoundException('Order not found');

    const measurementId = measurement?.id ?? measurement ?? null;
    if (measurementId) {
      const mDoc = await this.firebase.collection('measurements').doc(measurementId).get();
      if (!mDoc.exists) throw new NotFoundException('Measurement not found');
    }

    const payload = { ...data, order_id: orderId, measurement_id: measurementId };
    const ref = await this.firebase.collection(this.COLLECTION).add(payload);
    return this.toEntity(ref.id, payload);
  }

  async findAll(): Promise<OrderItem[]> {
    const snap = await this.firebase.collection(this.COLLECTION).get();
    return snap.docs.map(d => this.toEntity(d.id, d.data()));
  }

  async findOne(id: string): Promise<OrderItem> {
    const doc = await this.firebase.collection(this.COLLECTION).doc(id).get();
    if (!doc.exists) throw new NotFoundException(`Order item with ID ${id} not found`);
    return this.toEntity(doc.id, doc.data());
  }

  async findByOrder(orderId: string): Promise<OrderItem[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .where('order_id', '==', orderId).get();
    return snap.docs.map(d => this.toEntity(d.id, d.data()));
  }

  async update(id: string, itemData: Partial<OrderItem>): Promise<OrderItem> {
    await this.findOne(id);
    const { id: _id, ...payload } = itemData as any;
    await this.firebase.collection(this.COLLECTION).doc(id).update(payload);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.firebase.collection(this.COLLECTION).doc(id).delete();
  }
}
