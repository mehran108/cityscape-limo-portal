import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { OrderItemService } from './order-item.service';
import { OrderItem } from './order-item';

@Controller('order-items')
export class OrderItemController {
  constructor(private readonly itemService: OrderItemService) {}

  @Post()
  create(@Body() itemData: Partial<OrderItem>): Promise<OrderItem> {
    return this.itemService.create(itemData);
  }

  @Get()
  findAll(): Promise<OrderItem[]> {
    return this.itemService.findAll();
  }

  @Get('order/:orderId')
  findByOrder(@Param('orderId') orderId: number): Promise<OrderItem[]> {
    return this.itemService.findByOrder(orderId);
  }

  @Get(':id')
  findOne(@Param('id') id: number): Promise<OrderItem> {
    return this.itemService.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id') id: number,
    @Body() itemData: Partial<OrderItem>
  ): Promise<OrderItem> {
    return this.itemService.update(id, itemData);
  }

  @Delete(':id')
  remove(@Param('id') id: number): Promise<void> {
    return this.itemService.remove(id);
  }
}
