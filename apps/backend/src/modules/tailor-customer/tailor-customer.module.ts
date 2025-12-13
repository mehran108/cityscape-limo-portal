import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TailorCustomer } from './tailor-customer';
import { TailorCustomerController } from './tailor-customer.controller';
import { TailorCustomerService } from './tailor-customer.service';

@Module({
  imports: [TypeOrmModule.forFeature([TailorCustomer])],
  controllers: [TailorCustomerController],
  providers: [TailorCustomerService],
  exports: [TailorCustomerService]
})
export class TailorCustomerModule {}
