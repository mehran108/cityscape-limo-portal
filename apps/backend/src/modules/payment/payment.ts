import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity()
export class Payment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  stripeSessionId: string;

  @Column({default: 0, nullable: true})
  bookingId: number;

  @Column()
  amount: number;

  @Column()
  currency: string;

  @Column()
  status: string;

  @Column()
  customerEmail: string;

  @CreateDateColumn()
  createdAt: Date;
}
