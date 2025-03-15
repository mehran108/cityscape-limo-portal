/* eslint-disable @angular-eslint/prefer-standalone */
/* eslint-disable @nx/enforce-module-boundaries */
import { Component, OnInit, OnDestroy } from '@angular/core';
import { ApiService } from 'apps/frontend/src/services/api.service';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Table } from 'primeng/table';
import { Subscription } from 'rxjs';

interface Customer {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  pickupLocation: string;
  pickupLatLng?: any;
  destination: string;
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
    public apiService: ApiService
  ) {}
  ngOnInit(): void {
      this.getCustomers();
  }
  getCustomers() {
    this.apiService.getCustomers().subscribe(res => {
      this.customers = res;
    })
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
        this.customers = this.customers.filter(c => c.id !== customer.id);
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Customer deleted successfully'
        });
      }
    });
  }

  addCustomer() {
    console.log('here');
  }
  editCustomer(customer: Customer) {
    console.log('here');
  }
  onGlobalFilter(table: Table, event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    table.filterGlobal(filterValue, 'contains');
  }
}
