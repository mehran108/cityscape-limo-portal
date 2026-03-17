import { Controller, Get, Post, Put, Delete, Param, Body, Query } from '@nestjs/common';
import { WorkerPaymentService } from './worker-payment.service';
import { WorkerPayment } from './worker-payment';

@Controller('worker-payments')
export class WorkerPaymentController {
  constructor(private readonly paymentService: WorkerPaymentService) {}

  @Post()
  create(@Body() paymentData: Partial<WorkerPayment>): Promise<WorkerPayment> {
    return this.paymentService.create(paymentData);
  }

  @Get()
  findAll(): Promise<WorkerPayment[]> {
    return this.paymentService.findAll();
  }

  @Get('worker/:workerId')
  findByWorker(@Param('workerId') workerId: string): Promise<WorkerPayment[]> {
    return this.paymentService.findByWorker(workerId);
  }

  @Get('worker/:workerId/total')
  getTotalPaid(@Param('workerId') workerId: string): Promise<number> {
    return this.paymentService.getTotalPaidToWorker(workerId);
  }

  @Get('date-range')
  findByDateRange(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string
  ): Promise<WorkerPayment[]> {
    return this.paymentService.findByDateRange(new Date(startDate), new Date(endDate));
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<WorkerPayment> {
    return this.paymentService.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() paymentData: Partial<WorkerPayment>
  ): Promise<WorkerPayment> {
    return this.paymentService.update(id, paymentData);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.paymentService.remove(id);
  }
}


