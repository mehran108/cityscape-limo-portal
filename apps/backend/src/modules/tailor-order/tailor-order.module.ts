import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TailorOrder } from './tailor-order';
import { TailorOrderController } from './tailor-order.controller';
import { TailorOrderService } from './tailor-order.service';
import { TailorCustomer } from '../tailor-customer/tailor-customer';
import { OrderItem } from '../order-item/order-item';

@Module({
  imports: [TypeOrmModule.forFeature([TailorOrder, TailorCustomer, OrderItem])],
  controllers: [TailorOrderController],
  providers: [TailorOrderService],
  exports: [TailorOrderService]
})
export class TailorOrderModule {}
