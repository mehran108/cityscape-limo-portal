import { Controller, Get, Post, Put, Delete, Param, Body, Query, Patch } from '@nestjs/common';
import { WorkerService } from './worker.service';
import { Worker } from './worker';

@Controller('workers')
export class WorkerController {
  constructor(private readonly workerService: WorkerService) {}

  @Post()
  create(@Body() workerData: Partial<Worker>): Promise<Worker> {
    return this.workerService.create(workerData);
  }

  @Get()
  findAll(@Query('includeInactive') includeInactive?: string): Promise<Worker[]> {
    return this.workerService.findAll(includeInactive === 'true');
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<Worker> {
    return this.workerService.findOne(id);
  }

  @Get(':id/earnings')
  getEarnings(@Param('id') id: string): Promise<any> {
    return this.workerService.getWorkerEarnings(id);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() workerData: Partial<Worker>
  ): Promise<Worker> {
    return this.workerService.update(id, workerData);
  }

  @Patch(':id/deactivate')
  deactivate(@Param('id') id: string): Promise<Worker> {
    return this.workerService.deactivate(id);
  }

  @Patch(':id/activate')
  activate(@Param('id') id: string): Promise<Worker> {
    return this.workerService.activate(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.workerService.remove(id);
  }
}


