import { Module } from '@nestjs/common';
import { WorkerPaymentController } from './worker-payment.controller';
import { WorkerPaymentService } from './worker-payment.service';

@Module({
  controllers: [WorkerPaymentController],
  providers: [WorkerPaymentService],
  exports: [WorkerPaymentService]
})
export class WorkerPaymentModule {}
