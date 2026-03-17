import { Module } from '@nestjs/common';
import { WorkerRateController } from './worker-rate.controller';
import { WorkerRateService } from './worker-rate.service';

@Module({
  controllers: [WorkerRateController],
  providers: [WorkerRateService],
  exports: [WorkerRateService]
})
export class WorkerRateModule {}
