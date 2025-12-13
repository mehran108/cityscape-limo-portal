import { Injectable, NotFoundException } from '@nestjs/common';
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
    const expense = this.expenseRepository.create(expenseData);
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
    Object.assign(expense, expenseData);
    return await this.expenseRepository.save(expense);
  }

  async remove(id: number): Promise<void> {
    const expense = await this.findOne(id);
    await this.expenseRepository.remove(expense);
  }

  async getTotalByCategory(category: string): Promise<number> {
    const expenses = await this.findByCategory(category);
    return expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
  }

  async getTotalByDateRange(startDate: Date, endDate: Date): Promise<number> {
    const expenses = await this.findByDateRange(startDate, endDate);
    return expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
  }

  async getCategories(): Promise<string[]> {
    const expenses = await this.expenseRepository
      .createQueryBuilder('expense')
      .select('DISTINCT expense.category', 'category')
      .getRawMany();
    
    return expenses.map(e => e.category);
  }
}
