import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Measurement } from './measurement';
import { TailorCustomer } from '../tailor-customer/tailor-customer';

@Injectable()
export class MeasurementService {
  constructor(
    @InjectRepository(Measurement)
    private readonly measurementRepository: Repository<Measurement>,
    @InjectRepository(TailorCustomer)
    private readonly customerRepository: Repository<TailorCustomer>
  ) {}

  async create(measurementData: Partial<Measurement>): Promise<Measurement> {
    const { customer, ...data } = measurementData;
    
    // Ensure customer exists
    const customerEntity = await this.customerRepository.findOne({
      where: { id: (customer as any).id || customer }
    });

    if (!customerEntity) {
      throw new NotFoundException('Customer not found');
    }

    const measurement = this.measurementRepository.create({
      ...data,
      customer: customerEntity
    });
    
    return await this.measurementRepository.save(measurement);
  }

  async findAll(): Promise<Measurement[]> {
    return await this.measurementRepository.find({
      relations: ['customer'],
      order: { created_at: 'DESC' }
    });
  }

  async findOne(id: number): Promise<Measurement> {
    const measurement = await this.measurementRepository.findOne({
      where: { id },
      relations: ['customer']
    });
    
    if (!measurement) {
      throw new NotFoundException(`Measurement with ID ${id} not found`);
    }
    
    return measurement;
  }

  async findByCustomer(customerId: number): Promise<Measurement[]> {
    return await this.measurementRepository.find({
      where: { customer: { id: customerId } },
      relations: ['customer'],
      order: { created_at: 'DESC' }
    });
  }

  async findByCustomerAndGarment(customerId: number, garmentType: string): Promise<Measurement[]> {
    return await this.measurementRepository.find({
      where: {
        customer: { id: customerId },
        garment_type: garmentType
      },
      relations: ['customer'],
      order: { created_at: 'DESC' }
    });
  }

  async update(id: number, measurementData: Partial<Measurement>): Promise<Measurement> {
    const measurement = await this.findOne(id);
    Object.assign(measurement, measurementData);
    return await this.measurementRepository.save(measurement);
  }

  async remove(id: number): Promise<void> {
    const measurement = await this.findOne(id);
    await this.measurementRepository.remove(measurement);
  }
}
