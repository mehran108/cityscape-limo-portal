import { CustomerService } from './customer.service';
import { CustomerController } from './customer.controller';
/*
https://docs.nestjs.com/modules
*/

import { Module } from '@nestjs/common';
import { Customer } from './customer';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Booking } from '../booking/booking';

@Module({
  imports: [TypeOrmModule.forFeature([Customer, Booking])],
  controllers: [CustomerController],
  providers: [CustomerService],
  exports: [CustomerService]
})
export class CustomerModule {}
