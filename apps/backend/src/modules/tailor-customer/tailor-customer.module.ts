import { Module } from '@nestjs/common';
import { TailorCustomerController } from './tailor-customer.controller';
import { TailorCustomerService } from './tailor-customer.service';

@Module({
  controllers: [TailorCustomerController],
  providers: [TailorCustomerService],
  exports: [TailorCustomerService]
})
export class TailorCustomerModule {}
