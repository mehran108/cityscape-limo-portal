import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { TailorCustomer } from './tailor-customer';

@Injectable()
export class TailorCustomerService {
  constructor(
    @InjectRepository(TailorCustomer)
    private readonly customerRepository: Repository<TailorCustomer>
  ) {}

  async create(customerData: Partial<TailorCustomer>): Promise<TailorCustomer> {
    const customer = this.customerRepository.create(customerData);
    return await this.customerRepository.save(customer);
  }

  async findAll(): Promise<TailorCustomer[]> {
    return await this.customerRepository.find({
      relations: ['measurements', 'orders'],
      order: { created_at: 'DESC' }
    });
  }

  async findOne(id: number): Promise<TailorCustomer> {
    const customer = await this.customerRepository.findOne({
      where: { id },
      relations: ['measurements', 'orders']
    });
    
    if (!customer) {
      throw new NotFoundException(`Customer with ID ${id} not found`);
    }
    
    return customer;
  }

  async search(searchTerm: string): Promise<TailorCustomer[]> {
    return await this.customerRepository.find({
      where: [
        { name: Like(`%${searchTerm}%`) },
        { phone: Like(`%${searchTerm}%`) }
      ],
      relations: ['measurements', 'orders'],
      order: { created_at: 'DESC' }
    });
  }

  async update(id: number, customerData: Partial<TailorCustomer>): Promise<TailorCustomer> {
    const customer = await this.findOne(id);
    Object.assign(customer, customerData);
    return await this.customerRepository.save(customer);
  }

  async remove(id: number): Promise<void> {
    const customer = await this.findOne(id);
    await this.customerRepository.remove(customer);
  }

  async getCustomerHistory(id: number): Promise<any> {
    const customer = await this.customerRepository.findOne({
      where: { id },
      relations: ['orders', 'orders.items', 'orders.payments', 'measurements']
    });

    if (!customer) {
      throw new NotFoundException(`Customer with ID ${id} not found`);
    }

    return {
      customer,
      totalOrders: customer.orders.length,
      totalSpent: customer.orders.reduce((sum, order) => sum + Number(order.total_price), 0)
    };
  }
}
