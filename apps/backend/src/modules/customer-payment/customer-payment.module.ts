import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomerPayment } from './customer-payment';
import { CustomerPaymentController } from './customer-payment.controller';
import { CustomerPaymentService } from './customer-payment.service';
import { TailorOrder } from '../tailor-order/tailor-order';

@Module({
  imports: [TypeOrmModule.forFeature([CustomerPayment, TailorOrder])],
  controllers: [CustomerPaymentController],
  providers: [CustomerPaymentService],
  exports: [CustomerPaymentService]
})
export class CustomerPaymentModule {}
