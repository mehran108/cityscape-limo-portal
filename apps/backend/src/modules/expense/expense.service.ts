import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Expense } from './expense';

@Injectable()
export class ExpenseService {
  constructor(
    @InjectRepository(Expense)
    private readonly expenseRepository: Repository<Expense>
  ) {}

  async create(expenseData: Partial<Expense>): Promise<Expense> {
    // Validate required fields
    if (!expenseData.category) {
      throw new BadRequestException('Category is required');
    }
    
    if (!expenseData.amount) {
      throw new BadRequestException('Amount is required');
    }

    const amount = Number(expenseData.amount);
    if (isNaN(amount) || amount <= 0) {
      throw new BadRequestException('Amount must be a positive number greater than 0');
    }

    if (!expenseData.expense_date) {
      throw new BadRequestException('Expense date is required');
    }

    const expense = this.expenseRepository.create({
      ...expenseData,
      amount: Math.round(amount * 100) / 100 // Ensure 2 decimal precision
    });
    return await this.expenseRepository.save(expense);
  }

  async findAll(): Promise<Expense[]> {
    return await this.expenseRepository.find({
      order: { expense_date: 'DESC' }
    });
  }

  async findOne(id: number): Promise<Expense> {
    const expense = await this.expenseRepository.findOne({
      where: { id }
    });
    
    if (!expense) {
      throw new NotFoundException(`Expense with ID ${id} not found`);
    }
    
    return expense;
  }

  async findByCategory(category: string): Promise<Expense[]> {
    return await this.expenseRepository.find({
      where: { category },
      order: { expense_date: 'DESC' }
    });
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<Expense[]> {
    return await this.expenseRepository.find({
      where: {
        expense_date: Between(startDate, endDate)
      },
      order: { expense_date: 'DESC' }
    });
  }

  async update(id: number, expenseData: Partial<Expense>): Promise<Expense> {
    const expense = await this.findOne(id);
    
    // Validate amount if provided
    if (expenseData.amount !== undefined) {
      const amount = Number(expenseData.amount);
      if (isNaN(amount) || amount <= 0) {
        throw new BadRequestException('Amount must be a positive number greater than 0');
      }
      expenseData.amount = Math.round(amount * 100) / 100;
    }

    // Validate category if provided
    if (expenseData.category && !expenseData.category.trim()) {
      throw new BadRequestException('Category cannot be empty');
    }

    // Validate expense_date if provided
    if (expenseData.expense_date && !this.isValidDate(expenseData.expense_date)) {
      throw new BadRequestException('Invalid expense date');
    }

    Object.assign(expense, expenseData);
    return await this.expenseRepository.save(expense);
  }

  private isValidDate(date: any): boolean {
    if (date instanceof Date) return true;
    const d = new Date(date);
    return d instanceof Date && !isNaN(d.getTime());
  }

  async remove(id: number): Promise<void> {
    const expense = await this.findOne(id);
    await this.expenseRepository.remove(expense);
  }

  async getTotalByCategory(category: string): Promise<number> {
    if (!category) {
      throw new BadRequestException('Category is required');
    }
    
    try {
      const expenses = await this.findByCategory(category);
      const total = expenses.reduce((sum, expense) => {
        const amount = Number(expense.amount) || 0;
        return sum + (isNaN(amount) ? 0 : amount);
      }, 0);
      return Math.round(total * 100) / 100;
    } catch (error) {
      console.error('Error calculating total by category:', error);
      return 0;
    }
  }

  async getTotalByDateRange(startDate: Date, endDate: Date): Promise<number> {
    if (!startDate || !endDate) {
      throw new BadRequestException('Start date and end date are required');
    }

    if (startDate > endDate) {
      throw new BadRequestException('Start date cannot be after end date');
    }

    try {
      const expenses = await this.findByDateRange(startDate, endDate);
      const total = expenses.reduce((sum, expense) => {
        const amount = Number(expense.amount) || 0;
        return sum + (isNaN(amount) ? 0 : amount);
      }, 0);
      return Math.round(total * 100) / 100;
    } catch (error) {
      console.error('Error calculating total by date range:', error);
      return 0;
    }
  }

  async getCategories(): Promise<string[]> {
    const expenses = await this.expenseRepository
      .createQueryBuilder('expense')
      .select('DISTINCT expense.category', 'category')
      .getRawMany();
    
    return expenses.map(e => e.category);
  }
}
