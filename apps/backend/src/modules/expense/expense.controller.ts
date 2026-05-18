import { Controller, Get, Post, Put, Delete, Param, Body, Query, BadRequestException } from '@nestjs/common';
import { ExpenseService } from './expense.service';
import { Expense } from './expense';

@Controller('expenses')
export class ExpenseController {
  constructor(private readonly expenseService: ExpenseService) {}

  @Post()
  create(@Body() expenseData: Partial<Expense>): Promise<Expense> {
    return this.expenseService.create(expenseData);
  }

  @Get()
  findAll(): Promise<Expense[]> {
    return this.expenseService.findAll();
  }

  @Get('categories')
  getCategories(): Promise<string[]> {
    return this.expenseService.getCategories();
  }

  @Get('category/:category')
  findByCategory(@Param('category') category: string): Promise<Expense[]> {
    return this.expenseService.findByCategory(category);
  }

  @Get('category/:category/total')
  getTotalByCategory(@Param('category') category: string): Promise<number> {
    return this.expenseService.getTotalByCategory(category);
  }

  @Get('date-range')
  findByDateRange(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string
  ): Promise<Expense[]> {
    return this.expenseService.findByDateRange(new Date(startDate), new Date(endDate));
  }

  @Get('date-range/total')
  getTotalByDateRange(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string
  ): Promise<number> {
    return this.expenseService.getTotalByDateRange(new Date(startDate), new Date(endDate));
  }

  @Get(':id')
  findOne(@Param('id') id: number): Promise<Expense> {
    return this.expenseService.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id') id: number,
    @Body() expenseData: Partial<Expense>
  ): Promise<Expense> {
    return this.expenseService.update(id, expenseData);
  }

  @Delete(':id')
  remove(@Param('id') id: number): Promise<void> {
    return this.expenseService.remove(id);
  }
}
