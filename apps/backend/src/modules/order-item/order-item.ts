import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany } from 'typeorm';
import { TailorOrder } from '../tailor-order/tailor-order';
import { Measurement } from '../measurement/measurement';
import { TaskAssignment } from '../task-assignment/task-assignment';

@Entity()
export class OrderItem {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => TailorOrder, (order) => order.items, { nullable: false })
  order: TailorOrder;

  @Column({ nullable: false })
  garment_type: string; // e.g., SHIRT, PANT, SUIT

  @Column({ default: 1 })
  quantity: number;

  @ManyToOne(() => Measurement, { nullable: true })
  measurement: Measurement;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  item_price: number;

  @Column({ type: 'longtext', nullable: true })
  image_url: string;

  @OneToMany(() => TaskAssignment, (assignment) => assignment.order_item, { cascade: true })
  task_assignments: TaskAssignment[];
}
