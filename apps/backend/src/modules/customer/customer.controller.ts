/*
https://docs.nestjs.com/controllers#controllers
*/
import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { CustomerService } from './customer.service';
import { Customer } from './customer';

@Controller('customers')
export class CustomerController {
    constructor(private readonly customerService: CustomerService) {}

  @Post()
  create(@Body() customerData: Customer): Promise<Customer> {
    console.log('Creating customer with data:', customerData);
    return this.customerService.create(customerData);
  }

  @Get()
  findAll(): Promise<Customer[]> {
    return this.customerService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: number): Promise<Customer> {
    return this.customerService.findOne(id);
  }

  @Put(':id')
  update(@Param('id') id: number, @Body() customerData: Customer): Promise<Customer> {
    console.log('Updating customer with data:', customerData);
    return this.customerService.update(id, customerData);
  }

  // @Delete(':id')
  // remove(@Param('id') id: number): Promise<void> {
  //   return this.customerService.remove(id);
  // }
}
