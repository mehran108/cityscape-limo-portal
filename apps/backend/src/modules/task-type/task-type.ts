import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class TaskType {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: false, unique: true })
  name: string; // e.g., CUTTING, STITCHING, PRESSING, FINISHING

  @Column({ nullable: false })
  garment_type: string; // e.g., SHIRT, PANT, SUIT, KURTA

  @Column({ type: 'text', nullable: true })
  description: string;
}
