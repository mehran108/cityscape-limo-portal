import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn } from 'typeorm';
import { OrderItem } from '../order-item/order-item';
import { Worker } from '../worker/worker';

export enum TaskStatus {
  ASSIGNED = 'ASSIGNED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED'
}

@Entity()
export class TaskAssignment {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => OrderItem, (item) => item.task_assignments, { nullable: false })
  order_item: OrderItem;

  @Column({ nullable: false })
  task_type: string; // e.g., CUTTING, STITCHING, FINISHING

  @ManyToOne(() => Worker, (worker) => worker.assignments, { nullable: false })
  worker: Worker;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: false })
  rate: number; // Rate snapshot at assignment time

  @Column({
    type: 'enum',
    enum: TaskStatus,
    default: TaskStatus.ASSIGNED
  })
  status: TaskStatus;

  @CreateDateColumn()
  assigned_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  completed_at: Date;

  @Column({ type: 'text', nullable: true })
  notes: string;
}
