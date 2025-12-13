import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Measurement } from './measurement';
import { MeasurementController } from './measurement.controller';
import { MeasurementService } from './measurement.service';
import { TailorCustomer } from '../tailor-customer/tailor-customer';

@Module({
  imports: [TypeOrmModule.forFeature([Measurement, TailorCustomer])],
  controllers: [MeasurementController],
  providers: [MeasurementService],
  exports: [MeasurementService]
})
export class MeasurementModule {}
