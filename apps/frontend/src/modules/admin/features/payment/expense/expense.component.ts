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
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { Textarea } from 'primeng/inputtextarea';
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
    DropdownModule,
    CalendarModule,
    InputNumberModule,
    InputTextModule,
    Textarea,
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
  editingExpenseId: string | null = null;
  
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
    
    if (this.selectedCategory) {
      this.tailorApi.getExpensesByCategory(this.selectedCategory).subscribe({
        next: (data) => {
          this.expenses = this.filterByDateRange(data);
          this.loading = false;
        },
        error: (error) => {
          this.handleError('Failed to load expenses', error);
        }
      });
    } else if (this.startDate && this.endDate) {
      this.tailorApi.getExpensesByDateRange(
        this.startDate.toISOString().split('T')[0],
        this.endDate.toISOString().split('T')[0]
      ).subscribe({
        next: (data) => {
          this.expenses = data;
          this.loading = false;
        },
        error: (error) => {
          this.handleError('Failed to load expenses', error);
        }
      });
    } else {
      this.tailorApi.getExpenses().subscribe({
        next: (data) => {
          this.expenses = data;
          this.loading = false;
        },
        error: (error) => {
          this.handleError('Failed to load expenses', error);
        }
      });
    }
  }

  filterByDateRange(expenses: any[]): any[] {
    if (!this.startDate || !this.endDate) return expenses;
    
    return expenses.filter(expense => {
      const expenseDate = new Date(expense.expense_date);
      return expenseDate >= this.startDate! && expenseDate <= this.endDate!;
    });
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
        detail: 'Please fill all required fields'
      });
      return;
    }

    const expenseData = this.expenseForm.value;

    const saveExpense$ = this.editingExpenseId
      ? this.tailorApi.updateExpense(this.editingExpenseId, expenseData)
      : this.tailorApi.createExpense(expenseData);

    saveExpense$.subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Expense saved successfully'
        });
        this.showDialog = false;
        this.loadExpenses();
      },
      error: (error) => {
        console.error('Error saving expense:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to save expense'
        });
      }
    });
  }

  deleteExpense(expense: any) {
    this.confirmationService.confirm({
      message: 'Are you sure you want to delete this expense?',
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
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Failed to delete expense'
            });
          }
        });
      }
    });
  }

  getTotalExpenses(): number {
    return this.expenses.reduce((sum, expense) => sum + (expense.amount || 0), 0);
  }

  getAverageExpense(): number {
    if (this.expenses.length === 0) return 0;
    return Math.round(this.getTotalExpenses() / this.expenses.length);
  }

  getTopCategory(): string {
    if (this.expenses.length === 0) return 'N/A';
    
    const categoryTotals: { [key: string]: number } = {};
    this.expenses.forEach(expense => {
      const category = expense.category || 'OTHER';
      categoryTotals[category] = (categoryTotals[category] || 0) + expense.amount;
    });
    
    const topCategory = Object.keys(categoryTotals).reduce((a, b) => 
      categoryTotals[a] > categoryTotals[b] ? a : b
    );
    
    return this.formatCategory(topCategory);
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
    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: message
    });
    this.loading = false;
  }
}
