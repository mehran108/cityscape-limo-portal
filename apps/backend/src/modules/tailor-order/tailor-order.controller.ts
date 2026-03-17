import { Controller, Get, Post, Put, Delete, Param, Body, Query, Patch } from '@nestjs/common';
import { TailorOrderService } from './tailor-order.service';
import { TailorOrder, OrderStatus } from './tailor-order';

@Controller('tailor-orders')
export class TailorOrderController {
  constructor(private readonly orderService: TailorOrderService) {}

  @Post()
  create(@Body() orderData: Partial<TailorOrder>): Promise<TailorOrder> {
    return this.orderService.create(orderData);
  }

  @Get()
  findAll(): Promise<TailorOrder[]> {
    return this.orderService.findAll();
  }

  @Get('pending')
  getPending(): Promise<TailorOrder[]> {
    return this.orderService.getPendingOrders();
  }

  @Get('status/:status')
  findByStatus(@Param('status') status: OrderStatus): Promise<TailorOrder[]> {
    return this.orderService.findByStatus(status);
  }

  @Get('customer/:customerId')
  findByCustomer(@Param('customerId') customerId: string): Promise<TailorOrder[]> {
    return this.orderService.findByCustomer(customerId);
  }

  @Get('date-range')
  findByDateRange(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string
  ): Promise<TailorOrder[]> {
    return this.orderService.findByDateRange(new Date(startDate), new Date(endDate));
  }

  @Get('number/:orderNumber')
  findByOrderNumber(@Param('orderNumber') orderNumber: string): Promise<TailorOrder> {
    return this.orderService.findByOrderNumber(orderNumber);
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<TailorOrder> {
    return this.orderService.findOne(id);
  }

  @Get(':id/summary')
  getSummary(@Param('id') id: string): Promise<any> {
    return this.orderService.getOrderSummary(id);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() orderData: Partial<TailorOrder>
  ): Promise<TailorOrder> {
    return this.orderService.update(id, orderData);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: OrderStatus
  ): Promise<TailorOrder> {
    return this.orderService.updateStatus(id, status);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.orderService.remove(id);
  }
}


