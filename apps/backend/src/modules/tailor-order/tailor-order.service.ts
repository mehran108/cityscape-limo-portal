import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { TailorOrder, OrderStatus } from './tailor-order';

@Injectable()
export class TailorOrderService {
  private readonly COLLECTION = 'tailor_orders';

  constructor(private readonly firebase: FirebaseService) {}

  private generateOrderNumber(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `ORD-${year}${month}${day}-${random}`;
  }

  private toEntity(id: string, data: any): TailorOrder {
    return { id, ...data,
      order_date: data.order_date?.toDate?.() ?? data.order_date,
      delivery_date: data.delivery_date?.toDate?.() ?? data.delivery_date,
      created_at: data.created_at?.toDate?.() ?? data.created_at,
    } as any;
  }

  private async attachRelations(order: any): Promise<any> {
    if (order.customer_id) {
      const custDoc = await this.firebase.collection('tailor_customers').doc(order.customer_id).get();
      if (custDoc.exists) order.customer = { id: custDoc.id, ...custDoc.data() };
    }
    const itemsSnap = await this.firebase.collection('order_items')
      .where('order_id', '==', order.id).get();
    order.items = itemsSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    const paySnap = await this.firebase.collection('customer_payments')
      .where('order_id', '==', order.id).get();
    order.payments = paySnap.docs.map(d => ({ id: d.id, ...d.data() }));
    return order;
  }

  async create(orderData: Partial<TailorOrder>): Promise<TailorOrder> {
    const { customer, items, ...data } = orderData as any;
    const customerId = customer?.id ?? customer;

    const custDoc = await this.firebase.collection('tailor_customers').doc(customerId).get();
    if (!custDoc.exists) throw new NotFoundException('Customer not found');

    const payload = {
      ...data,
      customer_id: customerId,
      order_number: this.generateOrderNumber(),
      status: data.status ?? OrderStatus.BOOKED,
      created_at: new Date(),
    };
    const ref = await this.firebase.collection(this.COLLECTION).add(payload);
    return this.toEntity(ref.id, payload);
  }

  async findAll(): Promise<TailorOrder[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .orderBy('created_at', 'desc').get();
    const orders = snap.docs.map(d => this.toEntity(d.id, d.data()));
    for (const order of orders) await this.attachRelations(order);
    return orders;
  }

  async findOne(id: string): Promise<TailorOrder> {
    const doc = await this.firebase.collection(this.COLLECTION).doc(id).get();
    if (!doc.exists) throw new NotFoundException(`Order with ID ${id} not found`);
    const order = this.toEntity(doc.id, doc.data());
    await this.attachRelations(order);
    return order;
  }

  async findByOrderNumber(orderNumber: string): Promise<TailorOrder> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .where('order_number', '==', orderNumber).limit(1).get();
    if (snap.empty) throw new NotFoundException(`Order with number ${orderNumber} not found`);
    const order = this.toEntity(snap.docs[0].id, snap.docs[0].data());
    await this.attachRelations(order);
    return order;
  }

  async findByStatus(status: OrderStatus): Promise<TailorOrder[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .where('status', '==', status).orderBy('created_at', 'desc').get();
    return Promise.all(snap.docs
      .map(d => this.toEntity(d.id, d.data()))
      .map(o => this.attachRelations(o)));
  }

  async findByCustomer(customerId: string): Promise<TailorOrder[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .where('customer_id', '==', customerId).orderBy('created_at', 'desc').get();
    return snap.docs.map(d => this.toEntity(d.id, d.data()));
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<TailorOrder[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .where('created_at', '>=', startDate)
      .where('created_at', '<=', endDate)
      .orderBy('created_at', 'desc').get();
    return snap.docs.map(d => this.toEntity(d.id, d.data()));
  }

  async update(id: string, orderData: Partial<TailorOrder>): Promise<TailorOrder> {
    await this.findOne(id);
    const { id: _id, order_number: _on, ...payload } = orderData as any;
    await this.firebase.collection(this.COLLECTION).doc(id).update(payload);
    return this.findOne(id);
  }

  async updateStatus(id: string, status: OrderStatus): Promise<TailorOrder> {
    const order = await this.findOne(id);
    const validTransitions: Record<OrderStatus, OrderStatus[]> = {
      [OrderStatus.BOOKED]: [OrderStatus.CUTTING],
      [OrderStatus.CUTTING]: [OrderStatus.STITCHING],
      [OrderStatus.STITCHING]: [OrderStatus.FINISHING],
      [OrderStatus.FINISHING]: [OrderStatus.READY],
      [OrderStatus.READY]: [OrderStatus.DELIVERED],
      [OrderStatus.DELIVERED]: []
    };
    if (!validTransitions[(order as any).status].includes(status)) {
      throw new BadRequestException(
        `Invalid status transition from ${(order as any).status} to ${status}`);
    }
    await this.firebase.collection(this.COLLECTION).doc(id).update({ status });
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.firebase.collection(this.COLLECTION).doc(id).delete();
  }

  async getOrderSummary(id: string): Promise<any> {
    const order = await this.findOne(id) as any;
    const totalPaid = (order.payments ?? []).reduce((sum: number, p: any) => sum + Number(p.amount), 0);
    const balance = Number(order.total_price) - totalPaid;
    return { order, totalPaid, balance, itemCount: (order.items ?? []).length, isPaid: balance <= 0 };
  }

  async getPendingOrders(): Promise<TailorOrder[]> {
    const pendingStatuses = [OrderStatus.BOOKED, OrderStatus.CUTTING, OrderStatus.STITCHING,
      OrderStatus.FINISHING, OrderStatus.READY];
    const snaps = await Promise.all(
      pendingStatuses.map(s => this.firebase.collection(this.COLLECTION)
        .where('status', '==', s).get())
    );
    const orders = snaps.flatMap(snap => snap.docs.map(d => this.toEntity(d.id, d.data())));
    orders.sort((a, b) => new Date((a as any).delivery_date).getTime() - new Date((b as any).delivery_date).getTime());
    return orders;
  }
}
