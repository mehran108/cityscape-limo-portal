/*
https://docs.nestjs.com/providers#services
*/

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from './customer';
import { Booking } from '../booking/booking';

@Injectable()
export class CustomerService {
    constructor(
        @InjectRepository(Customer)
        private readonly customerRepository: Repository<Customer>,
        @InjectRepository(Booking)
        private readonly bookingRepository: Repository<Booking>
    ) {}
    
    async create(customer: Customer): Promise<Customer> {
        console.log('Saving customer to database:', customer);
        const savedCustomer = await this.customerRepository.save(customer);
        console.log('Customer saved successfully:', savedCustomer);
        return savedCustomer;
    }
    
    async findAll(): Promise<Customer[]> {
        return this.customerRepository.find();
    }
    
    async findOne(id: number): Promise<Customer> {
        const customer = await this.customerRepository.findOne({ where: { id } });
        console.log('Found customer:', customer);
        return customer;
    }
    
    async update(id: number, customerData: Customer): Promise<Customer> {
        console.log('Updating customer in database:', { id, customerData });
        await this.customerRepository.update(id, customerData);
        const updatedCustomer = await this.findOne(id);
        console.log('Customer updated successfully:', updatedCustomer);
        return updatedCustomer;
    }
    
    async remove(id: number): Promise<void> {
        // First, find all bookings for this customer
        const bookings = await this.bookingRepository.find({
            where: { customer: { id } }
        });

        // Delete all related bookings first
        if (bookings.length > 0) {
            await this.bookingRepository.remove(bookings);
        }

        // Then delete the customer
        await this.customerRepository.delete(id);
    }
}
