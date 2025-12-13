import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportController } from './report.controller';
import { ReportService } from './report.service';
import { TailorOrder } from '../tailor-order/tailor-order';
import { TaskAssignment } from '../task-assignment/task-assignment';
import { WorkerPayment } from '../worker-payment/worker-payment';
import { CustomerPayment } from '../customer-payment/customer-payment';
import { Expense } from '../expense/expense';
import { Worker } from '../worker/worker';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      TailorOrder,
      TaskAssignment,
      WorkerPayment,
      CustomerPayment,
      Expense,
      Worker
    ])
  ],
  controllers: [ReportController],
  providers: [ReportService],
  exports: [ReportService]
})
export class ReportModule {}
