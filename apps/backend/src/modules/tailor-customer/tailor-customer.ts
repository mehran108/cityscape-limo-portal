import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, OneToMany } from 'typeorm';
import { Measurement } from '../measurement/measurement';
import { TailorOrder } from '../tailor-order/tailor-order';

@Entity()
export class TailorCustomer {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: false })
  name: string;

  @Column({ nullable: false })
  phone: string;

  @Column({ nullable: true })
  address: string;

  @CreateDateColumn()
  created_at: Date;

  @OneToMany(() => Measurement, (measurement) => measurement.customer)
  measurements: Measurement[];

  @OneToMany(() => TailorOrder, (order) => order.customer)
  orders: TailorOrder[];
}
