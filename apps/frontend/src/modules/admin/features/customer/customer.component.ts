/* eslint-disable @angular-eslint/prefer-standalone */
/* eslint-disable @nx/enforce-module-boundaries */
import { Component, OnInit, OnDestroy } from '@angular/core';
import { ApiService } from 'apps/frontend/src/services/api.service';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Table } from 'primeng/table';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';

interface Customer {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phone: string;
  address: string;
  pickupLocation?: string;
  pickupLatLng?: any;
  destination?: string;
  destinationLatLng?: any;
  createdAt: Date;
}

@Component({
  selector: 'app-customer',
  standalone: false,
  templateUrl: './customer.component.html',
  styleUrl: './customer.component.css'
})
export class CustomerComponent implements OnInit, OnDestroy {
  customers: Customer[] = [];
  customerDialog = false;
  
  globalFilter = '';
  mapDialog = false;
  isLoading = true;
  private subscription: Subscription = new Subscription();

  constructor(
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
    public apiService: ApiService,
    private router: Router
  ) {}
  ngOnInit(): void {
      this.getCustomers();
  }
  getCustomers() {
    this.isLoading = true;
    this.apiService.getCustomers().subscribe({
      next: (res) => {
        this.customers = res.map((customer: Customer) => {
          const nameParts = customer.name.split(' ');
          return {
            ...customer,
            firstName: nameParts[0] || '',
            lastName: nameParts.slice(1).join(' ') || ''
          };
        });
        setTimeout(() => {
          this.isLoading = false;
        }, 1000);
      },
      error: (error) => {
        console.error('Error loading customers:', error);
        this.isLoading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load customers',
          life: 3000
        });
      }
    });
  }
  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  openNew() {
    this.customerDialog = true;
  }

  deleteCustomer(customer: Customer) {
    this.confirmationService.confirm({
      message: 'Are you sure you want to delete this customer?',
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.apiService.deleteCustomerAccount(customer.id.toString()).subscribe({
          next: () => {
            // Remove from local array
            this.customers = this.customers.filter(c => c.id !== customer.id);
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Customer deleted successfully'
            });
          },
          error: (error) => {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Failed to delete customer'
            });
          }
        });
      }
    });
  }

  addCustomer() {
    console.log('here');
  }
  editCustomer(customer: Customer) {
    console.log('Editing customer:', customer); // Debug log
    
    // Create a clean customer data object with all required fields
    const customerData = {
      id: customer.id,
      name: customer.name,
      firstName: customer.firstName,
      lastName: customer.lastName,
      email: customer.email,
      phone: customer.phone,
      address: customer.address
    };
    
    this.router.navigate(['/admin/customer-form'], { 
      state: { 
        customer: customerData, 
        isEdit: true 
      }
    });
  }
  onGlobalFilter(table: Table, event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    table.filterGlobal(filterValue, 'contains');
  }
}
