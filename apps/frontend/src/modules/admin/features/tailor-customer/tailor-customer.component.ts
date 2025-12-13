import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TailorApiService } from '../../../../services/tailor-api.service';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-tailor-customer',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    CardModule,
    ToastModule
  ],
  providers: [MessageService],
  templateUrl: './tailor-customer.component.html',
  styleUrl: './tailor-customer.component.css'
})
export class TailorCustomerComponent implements OnInit {
  customers: any[] = [];
  loading = false;
  searchTerm = '';

  constructor(
    private tailorApi: TailorApiService,
    private router: Router,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.loadCustomers();
  }

  loadCustomers() {
    this.loading = true;
    this.tailorApi.getTailorCustomers(this.searchTerm).subscribe({
      next: (data) => {
        this.customers = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading customers:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load customers'
        });
        this.loading = false;
      }
    });
  }

  onSearch() {
    this.loadCustomers();
  }

  createCustomer() {
    this.router.navigate(['/admin/customers/form']);
  }

  editCustomer(customer: any) {
    this.router.navigate(['/admin/customers/form'], { 
      queryParams: { id: customer.id } 
    });
  }

  viewHistory(customer: any) {
    this.router.navigate(['/admin/customers/history'], { queryParams: { customerId: customer.id } });
  }

  deleteCustomer(customer: any) {
    if (confirm(`Are you sure you want to delete ${customer.name}?`)) {
      this.tailorApi.deleteTailorCustomer(customer.id).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Customer deleted successfully'
          });
          this.loadCustomers();
        },
        error: (error) => {
          console.error('Error deleting customer:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to delete customer'
          });
        }
      });
    }
  }
}
