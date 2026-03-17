import { Controller, Get, Post, Put, Delete, Param, Body, Query } from '@nestjs/common';
import { TailorCustomerService } from './tailor-customer.service';
import { TailorCustomer } from './tailor-customer';

@Controller('tailor-customers')
export class TailorCustomerController {
  constructor(private readonly customerService: TailorCustomerService) {}

  @Post()
  create(@Body() customerData: Partial<TailorCustomer>): Promise<TailorCustomer> {
    return this.customerService.create(customerData);
  }

  @Get()
  findAll(@Query('search') search?: string): Promise<TailorCustomer[]> {
    if (search) {
      return this.customerService.search(search);
    }
    return this.customerService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<TailorCustomer> {
    return this.customerService.findOne(id);
  }

  @Get(':id/history')
  getHistory(@Param('id') id: string): Promise<any> {
    return this.customerService.getCustomerHistory(id);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() customerData: Partial<TailorCustomer>
  ): Promise<TailorCustomer> {
    return this.customerService.update(id, customerData);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.customerService.remove(id);
  }
}


