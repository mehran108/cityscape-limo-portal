import { Module } from '@nestjs/common';
import { TailorOrderController } from './tailor-order.controller';
import { TailorOrderService } from './tailor-order.service';

@Module({
  controllers: [TailorOrderController],
  providers: [TailorOrderService],
  exports: [TailorOrderService]
})
export class TailorOrderModule {}
