/*
https://docs.nestjs.com/providers#services
*/

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from './customer';

@Injectable()
export class CustomerService {
    constructor(
        @InjectRepository(Customer)
        private readonly customerRepository: Repository<Customer>,
      ) {}
    
      async create(customer: Customer): Promise<Customer> {
        return this.customerRepository.save(customer);
      }
    
      async findAll(): Promise<Customer[]> {
        return this.customerRepository.find();
      }
    
      async findOne(id: number): Promise<Customer> {
        return this.customerRepository.findOne({ where: { id } });
      }
    
      async update(id: number, customerData: Customer): Promise<Customer> {
        await this.customerRepository.update(id, customerData);
        return this.findOne(id);
      }
    
      async remove(id: number): Promise<void> {
        await this.customerRepository.delete(id);
      }
}
