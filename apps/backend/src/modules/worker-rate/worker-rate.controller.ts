import { Controller, Get, Post, Put, Delete, Param, Body, Query } from '@nestjs/common';
import { WorkerRateService } from './worker-rate.service';
import { WorkerRate } from './worker-rate';

@Controller('worker-rates')
export class WorkerRateController {
  constructor(private readonly rateService: WorkerRateService) {}

  @Post()
  create(@Body() rateData: Partial<WorkerRate>): Promise<WorkerRate> {
    return this.rateService.create(rateData);
  }

  @Get()
  findAll(): Promise<WorkerRate[]> {
    return this.rateService.findAll();
  }

  @Get('worker/:workerId')
  findByWorker(@Param('workerId') workerId: string): Promise<WorkerRate[]> {
    return this.rateService.findByWorker(workerId);
  }

  @Get('find')
  findRate(
    @Query('workerId') workerId: string,
    @Query('garmentType') garmentType: string,
    @Query('taskType') taskType: string
  ): Promise<WorkerRate | null> {
    return this.rateService.findRate(workerId, garmentType, taskType);
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<WorkerRate> {
    return this.rateService.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() rateData: Partial<WorkerRate>
  ): Promise<WorkerRate> {
    return this.rateService.update(id, rateData);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.rateService.remove(id);
  }
}


