import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderItem } from './order-item';
import { OrderItemController } from './order-item.controller';
import { OrderItemService } from './order-item.service';
import { TailorOrder } from '../tailor-order/tailor-order';
import { Measurement } from '../measurement/measurement';

@Module({
  imports: [TypeOrmModule.forFeature([OrderItem, TailorOrder, Measurement])],
  controllers: [OrderItemController],
  providers: [OrderItemService],
  exports: [OrderItemService]
})
export class OrderItemModule {}
