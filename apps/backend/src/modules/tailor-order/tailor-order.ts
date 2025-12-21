import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn, OneToMany } from 'typeorm';
import { TailorCustomer } from '../tailor-customer/tailor-customer';
import { OrderItem } from '../order-item/order-item';
import { CustomerPayment } from '../customer-payment/customer-payment';

export enum OrderStatus {
  BOOKED = 'BOOKED',
  CUTTING = 'CUTTING',
  STITCHING = 'STITCHING',
  FINISHING = 'FINISHING',
  READY = 'READY',
  DELIVERED = 'DELIVERED'
}

@Entity()
export class TailorOrder {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, nullable: false })
  order_number: string; // Auto-generated: ORD-20250101-001

  @ManyToOne(() => TailorCustomer, (customer) => customer.orders, { nullable: false })
  customer: TailorCustomer;

  @Column({ type: 'datetime', nullable: false })
  order_date: Date;

  @Column({ type: 'datetime', nullable: false })
  delivery_date: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  total_price: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  advance_paid: number;

  @Column({
    type: 'enum',
    enum: OrderStatus,
    default: OrderStatus.BOOKED
  })
  status: OrderStatus;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn()
  created_at: Date;

  @OneToMany(() => OrderItem, (item) => item.order, { cascade: true })
  items: OrderItem[];

  @OneToMany(() => CustomerPayment, (payment) => payment.order)
  payments: CustomerPayment[];
}
