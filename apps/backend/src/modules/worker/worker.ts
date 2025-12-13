import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, OneToMany } from 'typeorm';
import { WorkerRate } from '../worker-rate/worker-rate';
import { TaskAssignment } from '../task-assignment/task-assignment';
import { WorkerPayment } from '../worker-payment/worker-payment';

@Entity()
export class Worker {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: false })
  name: string;

  @Column({ nullable: false })
  phone: string;

  @Column({ nullable: true })
  skill: string; // e.g., CUTTER, STITCHER, FINISHER

  @Column({ default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @OneToMany(() => WorkerRate, (rate) => rate.worker)
  rates: WorkerRate[];

  @OneToMany(() => TaskAssignment, (assignment) => assignment.worker)
  assignments: TaskAssignment[];

  @OneToMany(() => WorkerPayment, (payment) => payment.worker)
  payments: WorkerPayment[];
}
