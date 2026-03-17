import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { TabViewModule } from 'primeng/tabview';
import { TimelineModule } from 'primeng/timeline';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { Textarea } from 'primeng/inputtextarea';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService } from 'primeng/api';
import { TailorApiService } from 'apps/frontend/src/services/tailor-api.service';

@Component({
  selector: 'app-order-details',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardModule,
    TableModule,
    ButtonModule,
    ToastModule,
    TagModule,
    TabViewModule,
    TimelineModule,
    DialogModule,
    DropdownModule,
    Textarea,
    TooltipModule
  ],
  providers: [MessageService],
  templateUrl: './order-details.component.html',
  styleUrl: './order-details.component.css'
})
export class OrderDetailsComponent implements OnInit {
  orderId!: string;
  order: any = null;
  orderItems: any[] = [];
  taskAssignments: any[] = [];
  payments: any[] = [];
  loading = false;

  // Task Assignment Dialog
  showAssignDialog = false;
  selectedItem: any = null;
  taskForm!: FormGroup;
  workerOptions: any[] = [];
  taskTypeOptions: any[] = [
    { label: 'CUTTING', value: 'CUTTING' },
    { label: 'STITCHING', value: 'STITCHING' },
    { label: 'FINISHING', value: 'FINISHING' },
    { label: 'PRESSING', value: 'PRESSING' },
    { label: 'BUTTON_FIXING', value: 'BUTTON_FIXING' },
    { label: 'EMBROIDERY', value: 'EMBROIDERY' }
  ];

  orderStatusMap: any = {
    BOOKED: { severity: 'info', label: 'Booked', icon: 'pi pi-check-circle' },
    CUTTING: { severity: 'warning', label: 'Cutting', icon: 'pi pi-scissors' },
    STITCHING: { severity: 'warning', label: 'Stitching', icon: 'pi pi-sitemap' },
    FINISHING: { severity: 'warning', label: 'Finishing', icon: 'pi pi-sparkles' },
    READY: { severity: 'success', label: 'Ready', icon: 'pi pi-thumbs-up' },
    DELIVERED: { severity: 'success', label: 'Delivered', icon: 'pi pi-check' }
  };

  taskStatusMap: any = {
    ASSIGNED: { severity: 'info', label: 'Assigned' },
    IN_PROGRESS: { severity: 'warning', label: 'In Progress' },
    COMPLETED: { severity: 'success', label: 'Completed' }
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private tailorApi: TailorApiService,
    private messageService: MessageService
  ) {
    this.initTaskForm();
  }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['id']) {
        this.orderId = params['id'];
        this.loadOrderDetails();
        this.loadWorkers();
      }
    });
  }

  initTaskForm() {
    this.taskForm = this.fb.group({
      task_type: ['', Validators.required],
      worker: [null, Validators.required],
      notes: ['']
    });

    // Listen to form changes to update rate
    this.taskForm.valueChanges.subscribe(() => {
      this.updateWorkerRate();
    });
  }

  updateWorkerRate() {
    const worker = this.taskForm.get('worker')?.value;
    const taskType = this.taskForm.get('task_type')?.value;
    
    if (worker && taskType && this.selectedItem) {
      // Find the rate for this worker, task type, and garment type
      if (worker.rates && worker.rates.length > 0) {
        const matchingRate = worker.rates.find((rate: any) => 
          rate.task_type === taskType && 
          rate.garment_type === this.selectedItem.garment_type
        );
        
        if (matchingRate) {
          // Update worker object with the matched rate
          worker.rate = matchingRate.rate_amount;
        } else {
          worker.rate = 0;
        }
        // Trigger change detection
        this.taskForm.patchValue({ worker: worker }, { emitEvent: false });
      }
    }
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
    const totalPrice = this.order?.total_price || 0;
    const advancePaid = this.order?.advance_paid || 0;
    const additionalPayments = this.getTotalPaid();
    return totalPrice - advancePaid - additionalPayments;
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

  loadWorkers() {
    forkJoin([
      this.tailorApi.getWorkers(true),
      this.tailorApi.getWorkerRates()
    ]).subscribe({
      next: ([workers, allRates]: [any, any]) => {
        this.workerOptions = workers
          .filter((w: any) => w.is_active)
          .map((w: any) => ({
            label: w.name,
            value: {
              ...w,
              rates: allRates.filter((r: any) => r.worker_id === w.id),
              rate: 0
            }
          }));
      },
      error: (error: any) => {
        console.error('Error loading workers:', error);
      }
    });
  }

  openAssignTaskDialog(item: any) {
    this.selectedItem = item;
    this.taskForm.reset();
    this.showAssignDialog = true;
  }

  closeAssignDialog() {
    this.showAssignDialog = false;
    this.selectedItem = null;
    this.taskForm.reset();
  }

  submitTaskAssignment() {
    if (this.taskForm.invalid) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validation Error',
        detail: 'Please fill all required fields'
      });
      return;
    }

    const formValue = this.taskForm.value;
    const worker = formValue.worker;
    
    // Check if rate is configured
    if (!worker.rate || worker.rate === 0) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Rate Not Configured',
        detail: `Please configure rate for ${worker.name} for ${formValue.task_type} on ${this.selectedItem.garment_type} in Worker Rates module`
      });
      return;
    }

    this.loading = true;
    
    const assignmentData = {
      order_item: { id: this.selectedItem.id },
      task_type: formValue.task_type,
      worker: { id: worker.id },
      rate: worker.rate,
      status: 'ASSIGNED',
      notes: formValue.notes
    };

    this.tailorApi.createTaskAssignment(assignmentData).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: `Task assigned to ${worker.name} at ₨${worker.rate}/pc`
        });
        this.closeAssignDialog();
        this.loadTaskAssignments();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error assigning task:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to assign task'
        });
        this.loading = false;
      }
    });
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
