import { Controller, Get, Post, Put, Delete, Param, Body, Query } from '@nestjs/common';
import { CustomerPaymentService } from './customer-payment.service';
import { CustomerPayment } from './customer-payment';

@Controller('customer-payments')
export class CustomerPaymentController {
  constructor(private readonly paymentService: CustomerPaymentService) {}

  @Post()
  create(@Body() paymentData: Partial<CustomerPayment>): Promise<CustomerPayment> {
    return this.paymentService.create(paymentData);
  }

  @Get()
  findAll(): Promise<CustomerPayment[]> {
    return this.paymentService.findAll();
  }

  @Get('order/:orderId')
  findByOrder(@Param('orderId') orderId: string): Promise<CustomerPayment[]> {
    return this.paymentService.findByOrder(orderId);
  }

  @Get('order/:orderId/total')
  getTotalPaid(@Param('orderId') orderId: string): Promise<number> {
    return this.paymentService.getTotalPaidForOrder(orderId);
  }

  @Get('date-range')
  findByDateRange(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string
  ): Promise<CustomerPayment[]> {
    return this.paymentService.findByDateRange(new Date(startDate), new Date(endDate));
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<CustomerPayment> {
    return this.paymentService.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() paymentData: Partial<CustomerPayment>
  ): Promise<CustomerPayment> {
    return this.paymentService.update(id, paymentData);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.paymentService.remove(id);
  }
}


