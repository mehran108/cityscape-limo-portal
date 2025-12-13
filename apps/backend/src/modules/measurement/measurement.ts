import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn } from 'typeorm';
import { TailorCustomer } from '../tailor-customer/tailor-customer';

@Entity()
export class Measurement {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => TailorCustomer, (customer) => customer.measurements, { nullable: false })
  customer: TailorCustomer;

  @Column({ nullable: false })
  garment_type: string; // e.g., SHIRT, PANT, SUIT, KURTA

  @Column({ type: 'json', nullable: false })
  measurement_json: Record<string, any>; // Flexible key-value pairs like { "chest": 40, "length": 30 }

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn()
  created_at: Date;
}
