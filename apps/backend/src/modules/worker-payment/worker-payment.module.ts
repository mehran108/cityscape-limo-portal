import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkerPayment } from './worker-payment';
import { WorkerPaymentController } from './worker-payment.controller';
import { WorkerPaymentService } from './worker-payment.service';
import { Worker } from '../worker/worker';

@Module({
  imports: [TypeOrmModule.forFeature([WorkerPayment, Worker])],
  controllers: [WorkerPaymentController],
  providers: [WorkerPaymentService],
  exports: [WorkerPaymentService]
})
export class WorkerPaymentModule {}
