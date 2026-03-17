import { Controller, Get, Post, Put, Delete, Param, Body, Query } from '@nestjs/common';
import { MeasurementService } from './measurement.service';
import { Measurement } from './measurement';

@Controller('measurements')
export class MeasurementController {
  constructor(private readonly measurementService: MeasurementService) {}

  @Post()
  create(@Body() measurementData: Partial<Measurement>): Promise<Measurement> {
    return this.measurementService.create(measurementData);
  }

  @Get()
  findAll(): Promise<Measurement[]> {
    return this.measurementService.findAll();
  }

  @Get('customer/:customerId')
  findByCustomer(@Param('customerId') customerId: string): Promise<Measurement[]> {
    return this.measurementService.findByCustomer(customerId);
  }

  @Get('customer/:customerId/garment/:garmentType')
  findByCustomerAndGarment(
    @Param('customerId') customerId: string,
    @Param('garmentType') garmentType: string
  ): Promise<Measurement[]> {
    return this.measurementService.findByCustomerAndGarment(customerId, garmentType);
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<Measurement> {
    return this.measurementService.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() measurementData: Partial<Measurement>
  ): Promise<Measurement> {
    return this.measurementService.update(id, measurementData);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.measurementService.remove(id);
  }
}


