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
import { TagModule } from 'primeng/tag';
import { SelectModule } from 'primeng/select';
import { TooltipModule } from 'primeng/tooltip';
import { SkeletonModule } from 'primeng/skeleton';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-tailor-order',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    CardModule,
    ToastModule,
    TagModule,
    SelectModule,
    TooltipModule,
    SkeletonModule
  ],
  providers: [MessageService],
  templateUrl: './tailor-order.component.html',
  styleUrl: './tailor-order.component.css'
})
export class TailorOrderComponent implements OnInit {
  orders: any[] = [];
  loading = false;
  searchTerm = '';
  selectedStatus = '';

  statusOptions = [
    { label: 'All', value: '' },
    { label: 'Booked', value: 'BOOKED' },
    { label: 'Cutting', value: 'CUTTING' },
    { label: 'Stitching', value: 'STITCHING' },
    { label: 'Finishing', value: 'FINISHING' },
    { label: 'Ready', value: 'READY' },
    { label: 'Delivered', value: 'DELIVERED' }
  ];

  orderStatusMap: any = {
    BOOKED: { severity: 'info', label: 'Booked' },
    CUTTING: { severity: 'warn', label: 'Cutting' },
    STITCHING: { severity: 'warn', label: 'Stitching' },
    FINISHING: { severity: 'warn', label: 'Finishing' },
    READY: { severity: 'success', label: 'Ready' },
    DELIVERED: { severity: 'success', label: 'Delivered' }
  };

  constructor(
    private tailorApi: TailorApiService,
    private router: Router,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.loading = true;
    
    if (this.selectedStatus) {
      this.tailorApi.getOrdersByStatus(this.selectedStatus).subscribe({
        next: (data) => {
          this.orders = this.filterBySearch(data);
          this.loading = false;
        },
        error: (error) => {
          this.handleError('Failed to load orders', error);
        }
      });
    } else {
      this.tailorApi.getTailorOrders().subscribe({
        next: (data) => {
          this.orders = this.filterBySearch(data);
          this.loading = false;
        },
        error: (error) => {
          this.handleError('Failed to load orders', error);
        }
      });
    }
  }

  filterBySearch(orders: any[]): any[] {
    if (!this.searchTerm) return orders;
    
    const term = this.searchTerm.toLowerCase();
    return orders.filter(order => 
      order.order_number?.toLowerCase().includes(term) ||
      order.customer?.name?.toLowerCase().includes(term) ||
      order.customer?.phone?.toLowerCase().includes(term)
    );
  }

  onSearch() {
    this.loadOrders();
  }

  onStatusChange() {
    this.loadOrders();
  }

  addOrder() {
    this.router.navigate(['/admin/orders/form']);
  }

  viewOrder(order: any) {
    this.router.navigate(['/admin/orders/details'], { queryParams: { id: order.id } });
  }

  editOrder(order: any) {
    this.router.navigate(['/admin/orders/form'], { queryParams: { id: order.id } });
  }

  updateStatus(order: any) {
    this.router.navigate(['/admin/orders/status'], { queryParams: { id: order.id } });
  }

  updateStatusInline(order: any, newStatus: string) {
    const prevStatus = order.status;
    order.status = newStatus;
    this.tailorApi.updateOrderStatus(order.id, newStatus).subscribe({
      error: () => {
        order.status = prevStatus;
        this.messageService.add({ severity: 'error', summary: 'Failed to update status', life: 3000 });
      }
    });
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      BOOKED:    'badge-info',
      CUTTING:   'badge-warning',
      STITCHING: 'badge-warning',
      FINISHING: 'badge-warning',
      READY:     'badge-success',
      DELIVERED: 'badge-neutral',
    };
    return map[status] ?? 'badge-neutral';
  }

  getStatusLabel(status: string): string {
    return this.orderStatusMap[status]?.label ?? status;
  }

  getDaysLeftLabel(order: any): string {
    if (order.status === 'DELIVERED') return 'Delivered';
    const days = this.getDaysUntilDelivery(order.delivery_date);
    if (days < 0) return `${Math.abs(days)}d overdue`;
    if (days === 0) return 'Due today';
    return `${days}d left`;
  }

  getCustomerInitial(order: any): string {
    return (order.customer?.name ?? order.customer_name ?? '?').charAt(0).toUpperCase();
  }

  getBalance(order: any): number {
    const totalPrice = order.total_price || 0;
    const advancePaid = order.advance_paid || 0;
    const totalPaid = order.payments?.reduce((sum: number, payment: any) => sum + (payment.amount || 0), 0) || 0;
    return totalPrice - advancePaid - totalPaid;
  }

  getDaysUntilDelivery(deliveryDate: string): number {
    const today = new Date();
    const delivery = new Date(deliveryDate);
    const diffTime = delivery.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  getDeliveryStatusSeverity(days: number): 'success' | 'warn' | 'danger' {
    if (days < 0) return 'danger';
    if (days <= 2) return 'warn';
    return 'success';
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
