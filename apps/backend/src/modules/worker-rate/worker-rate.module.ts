import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkerRate } from './worker-rate';
import { WorkerRateController } from './worker-rate.controller';
import { WorkerRateService } from './worker-rate.service';
import { Worker } from '../worker/worker';

@Module({
  imports: [TypeOrmModule.forFeature([WorkerRate, Worker])],
  controllers: [WorkerRateController],
  providers: [WorkerRateService],
  exports: [WorkerRateService]
})
export class WorkerRateModule {}
