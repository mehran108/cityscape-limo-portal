import { CustomerService } from './customer.service';
import { CustomerController } from './customer.controller';
import { Module } from '@nestjs/common';

@Module({
  controllers: [CustomerController],
  providers: [CustomerService],
  exports: [CustomerService]
})
export class CustomerModule {}
