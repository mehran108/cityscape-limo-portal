import { Injectable, NotFoundException } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { Expense } from './expense';

@Injectable()
export class ExpenseService {
  private readonly COLLECTION = 'expenses';

  constructor(private readonly firebase: FirebaseService) {}

  private toEntity(id: string, data: any): Expense {
    return { id, ...data,
      expense_date: data.expense_date?.toDate?.() ?? data.expense_date,
      created_at: data.created_at?.toDate?.() ?? data.created_at,
    } as any;
  }

  async create(expenseData: Partial<Expense>): Promise<Expense> {
    const payload = { ...expenseData, created_at: new Date() };
    const ref = await this.firebase.collection(this.COLLECTION).add(payload);
    return this.toEntity(ref.id, payload);
  }

  async findAll(): Promise<Expense[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .orderBy('expense_date', 'desc').get();
    return snap.docs.map(d => this.toEntity(d.id, d.data()));
  }

  async findOne(id: string): Promise<Expense> {
    const doc = await this.firebase.collection(this.COLLECTION).doc(id).get();
    if (!doc.exists) throw new NotFoundException(`Expense with ID ${id} not found`);
    return this.toEntity(doc.id, doc.data());
  }

  async findByCategory(category: string): Promise<Expense[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .where('category', '==', category)
      .orderBy('expense_date', 'desc').get();
    return snap.docs.map(d => this.toEntity(d.id, d.data()));
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<Expense[]> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .where('expense_date', '>=', startDate)
      .where('expense_date', '<=', endDate)
      .orderBy('expense_date', 'desc').get();
    return snap.docs.map(d => this.toEntity(d.id, d.data()));
  }

  async update(id: string, expenseData: Partial<Expense>): Promise<Expense> {
    await this.findOne(id);
    const { id: _id, ...payload } = expenseData as any;
    await this.firebase.collection(this.COLLECTION).doc(id).update(payload);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.firebase.collection(this.COLLECTION).doc(id).delete();
  }

  async getTotalByCategory(category: string): Promise<number> {
    const expenses = await this.findByCategory(category);
    return expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  }

  async getTotalByDateRange(startDate: Date, endDate: Date): Promise<number> {
    const expenses = await this.findByDateRange(startDate, endDate);
    return expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  }

  async getCategories(): Promise<string[]> {
    const snap = await this.firebase.collection(this.COLLECTION).get();
    const categories = new Set<string>();
    snap.docs.forEach(d => { if (d.data().category) categories.add(d.data().category); });
    return Array.from(categories);
  }
}
