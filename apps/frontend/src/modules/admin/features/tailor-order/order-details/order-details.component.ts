import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { TabViewModule } from 'primeng/tabview';
import { TimelineModule } from 'primeng/timeline';
import { MessageService } from 'primeng/api';
import { TailorApiService } from 'apps/frontend/src/services/tailor-api.service';

@Component({
  selector: 'app-order-details',
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    TableModule,
    ButtonModule,
    ToastModule,
    TagModule,
    TabViewModule,
    TimelineModule
  ],
  providers: [MessageService],
  templateUrl: './order-details.component.html',
  styleUrl: './order-details.component.css'
})
export class OrderDetailsComponent implements OnInit {
  orderId!: number;
  order: any = null;
  orderItems: any[] = [];
  taskAssignments: any[] = [];
  payments: any[] = [];
  loading = false;

  orderStatusMap: any = {
    BOOKED: { severity: 'info', label: 'Booked', icon: 'pi-check-circle' },
    CUTTING: { severity: 'warning', label: 'Cutting', icon: 'pi-scissors' },
    STITCHING: { severity: 'warning', label: 'Stitching', icon: 'pi-sitemap' },
    FINISHING: { severity: 'warning', label: 'Finishing', icon: 'pi-sparkles' },
    READY: { severity: 'success', label: 'Ready', icon: 'pi-thumbs-up' },
    DELIVERED: { severity: 'success', label: 'Delivered', icon: 'pi-check' }
  };

  taskStatusMap: any = {
    ASSIGNED: { severity: 'info', label: 'Assigned' },
    IN_PROGRESS: { severity: 'warning', label: 'In Progress' },
    COMPLETED: { severity: 'success', label: 'Completed' }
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
        this.orderId = +params['id'];
        this.loadOrderDetails();
      }
    });
  }

  loadOrderDetails() {
    this.loading = true;
    
    this.tailorApi.getTailorOrder(this.orderId).subscribe({
      next: (order) => {
        this.order = order;
        this.loadOrderItems();
        this.loadTaskAssignments();
        this.loadPayments();
      },
      error: (error) => {
        console.error('Error loading order:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load order details'
        });
        this.loading = false;
      }
    });
  }

  loadOrderItems() {
    this.tailorApi.getOrderItemsByOrder(this.orderId).subscribe({
      next: (items: any) => {
        this.orderItems = items;
      },
      error: (error: any) => {
        console.error('Error loading order items:', error);
      }
    });
  }

  loadTaskAssignments() {
    // Get task assignments through order items
    this.tailorApi.getOrderItemsByOrder(this.orderId).subscribe({
      next: (items: any) => {
        const assignmentPromises = items.map((item: any) => 
          this.tailorApi.getTaskAssignmentsByOrderItem(item.id).toPromise()
        );
        Promise.all(assignmentPromises).then((results: any) => {
          this.taskAssignments = results.flat();
          this.loading = false;
        }).catch((error: any) => {
          console.error('Error loading task assignments:', error);
          this.loading = false;
        });
      },
      error: (error: any) => {
        console.error('Error loading order items:', error);
        this.loading = false;
      }
    });
  }

  loadPayments() {
    this.tailorApi.getCustomerPaymentsByOrder(this.orderId).subscribe({
      next: (payments: any) => {
        this.payments = payments;
      },
      error: (error: any) => {
        console.error('Error loading payments:', error);
      }
    });
  }

  getTotalPaid(): number {
    return this.payments.reduce((sum, payment) => sum + (payment.amount || 0), 0);
  }

  getBalance(): number {
    return (this.order?.total_amount || 0) - this.getTotalPaid();
  }

  getProgress(): number {
    if (!this.taskAssignments || this.taskAssignments.length === 0) return 0;
    const completedTasks = this.taskAssignments.filter(t => t.status === 'COMPLETED').length;
    return Math.round((completedTasks / this.taskAssignments.length) * 100);
  }

  editOrder() {
    this.router.navigate(['/admin/orders/form'], { queryParams: { id: this.orderId } });
  }

  updateStatus() {
    this.router.navigate(['/admin/orders/status'], { queryParams: { id: this.orderId } });
  }

  assignTasks() {
    this.router.navigate(['/admin/tasks/assign'], { queryParams: { orderId: this.orderId } });
  }

  addPayment() {
    this.router.navigate(['/admin/payments'], { queryParams: { orderId: this.orderId } });
  }

  goBack() {
    this.router.navigate(['/admin/orders']);
  }

  getDaysUntilDelivery(): number {
    if (!this.order) return 0;
    const today = new Date();
    const delivery = new Date(this.order.delivery_date);
    const diffTime = delivery.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
}
