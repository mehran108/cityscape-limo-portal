import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { CalendarModule } from 'primeng/calendar';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextarea } from 'primeng/inputtextarea';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TailorApiService } from 'apps/frontend/src/services/tailor-api.service';

@Component({
  selector: 'app-expense',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    CardModule,
    TableModule,
    ButtonModule,
    ToastModule,
    DialogModule,
    SelectModule,
    CalendarModule,
    InputNumberModule,
    InputTextModule,
    InputTextarea,
    ConfirmDialogModule
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './expense.component.html',
  styleUrl: './expense.component.css'
})
export class ExpenseComponent implements OnInit {
  expenses: any[] = [];
  loading = false;
  showDialog = false;
  expenseForm!: FormGroup;
  editingExpenseId: number | null = null;
  today = new Date();
  
  selectedCategory = '';
  startDate: Date | null = null;
  endDate: Date | null = null;

  categories = [
    { label: 'All', value: '' },
    { label: 'Rent', value: 'RENT' },
    { label: 'Utilities', value: 'UTILITIES' },
    { label: 'Supplies', value: 'SUPPLIES' },
    { label: 'Maintenance', value: 'MAINTENANCE' },
    { label: 'Transportation', value: 'TRANSPORTATION' },
    { label: 'Salary', value: 'SALARY' },
    { label: 'Other', value: 'OTHER' }
  ];

  constructor(
    private fb: FormBuilder,
    private tailorApi: TailorApiService,
    private router: Router,
    private messageService: MessageService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit() {
    this.initForm();
    this.loadExpenses();
  }

  initForm() {
    this.expenseForm = this.fb.group({
      category: ['', Validators.required],
      amount: [0, [Validators.required, Validators.min(1)]],
      expense_date: [new Date(), Validators.required],
      notes: ['', Validators.required]
    });
  }

  loadExpenses() {
    this.loading = true;
    
    try {
      if (this.selectedCategory) {
        this.tailorApi.getExpensesByCategory(this.selectedCategory).subscribe({
          next: (data) => {
            this.expenses = this.filterByDateRange(data || []);
            this.loading = false;
          },
          error: (error) => {
            this.handleError('Failed to load expenses by category', error);
          }
        });
      } else if (this.startDate && this.endDate) {
        this.tailorApi.getExpensesByDateRange(
          this.startDate.toISOString().split('T')[0],
          this.endDate.toISOString().split('T')[0]
        ).subscribe({
          next: (data) => {
            this.expenses = data || [];
            this.loading = false;
          },
          error: (error) => {
            this.handleError('Failed to load expenses for date range', error);
          }
        });
      } else {
        this.tailorApi.getExpenses().subscribe({
          next: (data) => {
            this.expenses = data || [];
            this.loading = false;
          },
          error: (error) => {
            this.handleError('Failed to load expenses', error);
          }
        });
      }
    } catch (error) {
      console.error('Error in loadExpenses:', error);
      this.handleError('Unexpected error loading expenses', error);
    }
  }

  filterByDateRange(expenses: any[]): any[] {
    try {
      if (!Array.isArray(expenses) || !this.startDate || !this.endDate) return expenses || [];
      
      return expenses.filter(expense => {
        if (!expense?.expense_date) return false;
        const expenseDate = new Date(expense.expense_date);
        if (isNaN(expenseDate.getTime())) return false;
        return expenseDate >= this.startDate! && expenseDate <= this.endDate!;
      });
    } catch (error) {
      console.error('Error filtering expenses by date range:', error);
      return expenses || [];
    }
  }

  onCategoryChange() {
    this.loadExpenses();
  }

  onDateFilter() {
    if (this.startDate && this.endDate) {
      this.loadExpenses();
    }
  }

  openAddDialog() {
    this.editingExpenseId = null;
    this.expenseForm.reset({
      expense_date: new Date(),
      amount: 0
    });
    this.showDialog = true;
  }

  editExpense(expense: any) {
    this.editingExpenseId = expense.id;
    this.expenseForm.patchValue({
      category: expense.category,
      amount: expense.amount,
      expense_date: new Date(expense.expense_date),
      notes: expense.notes
    });
    this.showDialog = true;
  }

  saveExpense() {
    if (this.expenseForm.invalid) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validation Error',
        detail: 'Please fill all required fields with valid values'
      });
      return;
    }

    const expenseData = this.expenseForm.value;
    
    // Validate amount
    const amount = this.safeNumber(expenseData.amount);
    if (amount <= 0) {
      this.messageService.add({
        severity: 'error',
        summary: 'Invalid Amount',
        detail: 'Expense amount must be greater than zero'
      });
      return;
    }

    const saveExpense$ = this.editingExpenseId
      ? this.tailorApi.updateExpense(this.editingExpenseId, { ...expenseData, amount })
      : this.tailorApi.createExpense({ ...expenseData, amount });

    saveExpense$.subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: `Expense ${this.editingExpenseId ? 'updated' : 'added'} successfully`
        });
        this.showDialog = false;
        this.loadExpenses();
      },
      error: (error) => {
        console.error('Error saving expense:', error);
        const errorMsg = error?.error?.message || 'Failed to save expense. Please try again.';
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: errorMsg
        });
      }
    });
  }

  deleteExpense(expense: any) {
    if (!expense?.id) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Invalid expense ID. Cannot delete.'
      });
      return;
    }

    this.confirmationService.confirm({
      message: `Are you sure you want to delete this expense (₨${this.safeNumber(expense?.amount)})? This action cannot be undone.`,
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.tailorApi.deleteExpense(expense.id).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Expense deleted successfully'
            });
            this.loadExpenses();
          },
          error: (error) => {
            console.error('Error deleting expense:', error);
            const errorMsg = error?.error?.message || 'Failed to delete expense. Please try again.';
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: errorMsg
            });
          }
        });
      }
    });
  }

  private safeNumber(value: any): number {
    const num = Number(value);
    return isNaN(num) || num < 0 ? 0 : num;
  }

  getTotalExpenses(): number {
    try {
      if (!Array.isArray(this.expenses)) return 0;
      const total = this.expenses.reduce((sum, expense) => sum + this.safeNumber(expense?.amount), 0);
      return Math.round(total * 100) / 100;
    } catch (error) {
      console.error('Error calculating total expenses:', error);
      return 0;
    }
  }

  getAverageExpense(): number {
    try {
      if (!Array.isArray(this.expenses) || this.expenses.length === 0) return 0;
      const total = this.getTotalExpenses();
      const avg = total / this.expenses.length;
      return Math.round(avg * 100) / 100;
    } catch (error) {
      console.error('Error calculating average expense:', error);
      return 0;
    }
  }

  getTopCategory(): string {
    try {
      if (!Array.isArray(this.expenses) || this.expenses.length === 0) return 'N/A';
      
      const categoryTotals: { [key: string]: number } = {};
      this.expenses.forEach(expense => {
        const category = expense?.category || 'OTHER';
        const amount = this.safeNumber(expense?.amount);
        categoryTotals[category] = (categoryTotals[category] || 0) + amount;
      });
      
      if (Object.keys(categoryTotals).length === 0) return 'N/A';
      
      const topCategory = Object.keys(categoryTotals).reduce((a, b) => 
        categoryTotals[a] > categoryTotals[b] ? a : b
      );
      
      return this.formatCategory(topCategory);
    } catch (error) {
      console.error('Error calculating top category:', error);
      return 'N/A';
    }
  }

  getDateRangeText(): string {
    if (this.startDate && this.endDate) {
      return `${this.startDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })} - ${this.endDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}`;
    }
    return 'All Time';
  }

  formatCategory(category: string): string {
    return category.charAt(0) + category.slice(1).toLowerCase().replace('_', ' ');
  }

  getCategoryIcon(category: string): string {
    const icons: { [key: string]: string } = {
      'RENT': 'pi-home',
      'UTILITIES': 'pi-bolt',
      'SUPPLIES': 'pi-box',
      'MAINTENANCE': 'pi-wrench',
      'TRANSPORTATION': 'pi-car',
      'SALARY': 'pi-users',
      'OTHER': 'pi-ellipsis-h'
    };
    return icons[category] || 'pi-tag';
  }

  handleError(message: string, error: any) {
    console.error(message, error);
    const errorMsg = error?.error?.message || message;
    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: errorMsg
    });
    this.loading = false;
  }
}
