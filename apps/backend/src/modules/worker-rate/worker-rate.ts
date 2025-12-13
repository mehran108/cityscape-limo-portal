import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn } from 'typeorm';
import { Worker } from '../worker/worker';

@Entity()
export class WorkerRate {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Worker, (worker) => worker.rates, { nullable: false })
  worker: Worker;

  @Column({ nullable: false })
  garment_type: string; // e.g., SHIRT, PANT, SUIT

  @Column({ nullable: false })
  task_type: string; // e.g., CUTTING, STITCHING, FINISHING

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: false })
  rate_amount: number; // Rate in rupees

  @CreateDateColumn()
  created_at: Date;
}
