import { Entity, Column, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
import { Customer } from '../customer/customer';
@Entity()
export class Booking {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Customer, (customer) => customer.id)
  customer: Customer;

  @Column()
  pickupLocation: string;

  @Column()
  destination: string;

  @Column()
  scheduledDate: Date;

  @Column()
  vehicleType: string;

  @Column()
  tripType: string;

  @Column({ nullable: false, default: false })
  isChildPresent: boolean;

  @Column({ nullable: false, default: false })
  extraChildSeat: boolean;

  @Column({ nullable: false, default: 0 })
  luggageQuantity: number;

  @Column({ nullable: false, default: '' })
  luggageSize: string;
}