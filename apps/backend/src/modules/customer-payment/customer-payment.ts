import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn } from 'typeorm';
import { TailorOrder } from '../tailor-order/tailor-order';

@Entity()
export class CustomerPayment {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => TailorOrder, (order) => order.payments, { nullable: false })
  order: TailorOrder;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: false })
  amount: number;

  @Column({ nullable: false })
  payment_mode: string; // e.g., CASH, CARD, BANK_TRANSFER

  @Column({ type: 'datetime', nullable: false })
  payment_date: Date;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn()
  created_at: Date;
}
