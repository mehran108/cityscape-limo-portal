import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, Timestamp } from 'typeorm';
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
  scheduledDate: string;

  @Column({ nullable: false, default: null })
  scheduledTime: Date;

  @Column()
  vehicleType: string;

  @Column()
  tripType: string;

  @Column()
  vehicleAddons: string;
  @Column()
  flightNo: string;
  @Column()
  noOfHours:number;

  
  @Column({ nullable: false, default: 'Booked' })
  status: string;

  @Column({ nullable: false, default: false })
  isChildPresent: boolean;

  @Column({ nullable: false, default: false })
  extraChildSeat: boolean;

  @Column({ nullable: false, default: 0 })
  luggageDetails: string;
  
  @Column({ nullable: false, default: 1 })
  passengerCount: number;
  
  @Column({ nullable: false, default: 1 })
  luggageCount: number;
  
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  basePrice: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  tolls: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  gratuity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  administrativeCharges: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  extras: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  discount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  totalPrice: number;
  @Column()
  extrasDetails: string;

  @Column({ nullable: false, default: false })
  isPaid: boolean;
}