import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Customer {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: false, default: '' }) // Ensuring default value to avoid NULL errors
  name: string;

  @Column({ nullable: false, default: '' }) // Email must always be provided but not unique
  email: string;

  @Column({ nullable: false, default: '' }) // Default empty string for phone
  phone: string;

  @Column({ nullable: true }) // Address is optional
  address: string;
}
