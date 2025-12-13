import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { MessageService } from 'primeng/api';
import { TabViewModule } from 'primeng/tabview';
import { TailorApiService } from 'apps/frontend/src/services/tailor-api.service';

@Component({
  selector: 'app-customer-history',
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    TableModule,
    ButtonModule,
    ToastModule,
    TagModule,
    TabViewModule
  ],
  providers: [MessageService],
  templateUrl: './customer-history.component.html',
  styleUrl: './customer-history.component.css'
})
export class CustomerHistoryComponent implements OnInit {
  customerId!: number;
  customer: any = null;
  orders: any[] = [];
  payments: any[] = [];
  measurements: any[] = [];
  loading = false;

  orderStatusMap: any = {
    BOOKED: { severity: 'info', label: 'Booked' },
    CUTTING: { severity: 'warning', label: 'Cutting' },
    STITCHING: { severity: 'warning', label: 'Stitching' },
    FINISHING: { severity: 'warning', label: 'Finishing' },
    READY: { severity: 'success', label: 'Ready' },
    DELIVERED: { severity: 'success', label: 'Delivered' }
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private tailorApi: TailorApiService,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['id']) {
        this.customerId = +params['id'];
        this.loadCustomerData();
      }
    });
  }

  loadCustomerData() {
    this.loading = true;
    
    this.tailorApi.getTailorCustomer(this.customerId).subscribe({
      next: (customer) => {
        this.customer = customer;
        this.loadOrders();
        this.loadPayments();
        this.loadMeasurements();
      },
      error: (error) => {
        console.error('Error loading customer:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load customer data'
        });
        this.loading = false;
      }
    });
  }

  loadOrders() {
    this.tailorApi.getOrdersByCustomer(this.customerId).subscribe({
      next: (orders) => {
        this.orders = orders;
      },
      error: (error) => {
        console.error('Error loading orders:', error);
      }
    });
  }

  loadPayments() {
    this.tailorApi.getOrdersByCustomer(this.customerId).subscribe({
      next: (orders: any) => {
        const allPayments: any[] = [];
        orders.forEach((order: any) => {
          if (order.payments && order.payments.length > 0) {
            allPayments.push(...order.payments.map((p: any) => ({ ...p, order })));
          }
        });
        this.payments = allPayments;
      },
      error: (error: any) => {
        console.error('Error loading payments:', error);
      }
    });
  }

  loadMeasurements() {
    this.tailorApi.getCustomerMeasurements(this.customerId).subscribe({
      next: (measurements: any) => {
        this.measurements = measurements;
        this.loading = false;
      },
      error: (error: any) => {
        console.error('Error loading measurements:', error);
        this.loading = false;
      }
    });
  }

  viewOrder(orderId: number) {
    this.router.navigate(['/admin/orders/details'], { queryParams: { id: orderId } });
  }

  getTotalPaid(): number {
    return this.payments.reduce((sum, payment) => sum + (payment.amount || 0), 0);
  }

  getTotalOrders(): number {
    return this.orders.length;
  }

  getTotalOrderAmount(): number {
    return this.orders.reduce((sum, order) => sum + (order.total_amount || 0), 0);
  }

  getBalance(): number {
    return this.getTotalOrderAmount() - this.getTotalPaid();
  }

  goBack() {
    this.router.navigate(['/admin/customers']);
  }

  editCustomer() {
    this.router.navigate(['/admin/customers/form'], { queryParams: { id: this.customerId } });
  }

  getObjectKeys(obj: any): string[] {
    return obj ? Object.keys(obj) : [];
  }

  formatKey(key: string): string {
    return key.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  }
}
