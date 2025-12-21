import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { TailorApiService } from '../../../../../services/tailor-api.service';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { DropdownModule } from 'primeng/dropdown';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-order-status-update',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardModule,
    ButtonModule,
    ToastModule,
    DropdownModule
  ],
  providers: [MessageService],
  templateUrl: './order-status-update.component.html',
  styleUrl: './order-status-update.component.css'
})
export class OrderStatusUpdateComponent implements OnInit {
  statusForm!: FormGroup;
  orderId!: number;
  order: any = null;
  loading = false;

  statusOptions = [
    { label: 'Booked', value: 'BOOKED', disabled: false },
    { label: 'Cutting', value: 'CUTTING', disabled: false },
    { label: 'Stitching', value: 'STITCHING', disabled: false },
    { label: 'Finishing', value: 'FINISHING', disabled: false },
    { label: 'Ready', value: 'READY', disabled: false },
    { label: 'Delivered', value: 'DELIVERED', disabled: false }
  ];

  constructor(
    private fb: FormBuilder,
    private tailorApi: TailorApiService,
    private router: Router,
    private route: ActivatedRoute,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.initForm();
    
    this.route.queryParams.subscribe(params => {
      if (params['id']) {
        this.orderId = +params['id'];
        this.loadOrder();
      }
    });
  }

  initForm() {
    this.statusForm = this.fb.group({
      status: ['', Validators.required]
    });
  }

  loadOrder() {
    this.loading = true;
    this.tailorApi.getTailorOrder(this.orderId).subscribe({
      next: (order) => {
        this.order = order;
        this.statusForm.patchValue({ status: order.status });
        this.filterStatusOptions();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading order:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load order'
        });
        this.loading = false;
      }
    });
  }

  filterStatusOptions() {
    // Define status workflow
    const statusFlow = ['BOOKED', 'CUTTING', 'STITCHING', 'FINISHING', 'READY', 'DELIVERED'];
    const currentIndex = statusFlow.indexOf(this.order.status);
    
    this.statusOptions = this.statusOptions.map((option, index) => ({
      ...option,
      disabled: index < currentIndex
    }));
  }

  isStepActive(status: string): boolean {
    return this.order?.status === status;
  }

  isStepCompleted(status: string): boolean {
    const statusFlow = ['BOOKED', 'CUTTING', 'STITCHING', 'FINISHING', 'READY', 'DELIVERED'];
    const currentIndex = statusFlow.indexOf(this.order?.status);
    const stepIndex = statusFlow.indexOf(status);
    return stepIndex < currentIndex;
  }

  onSubmit() {
    if (this.statusForm.invalid) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validation Error',
        detail: 'Please select a status'
      });
      return;
    }

    const newStatus = this.statusForm.value.status;
    
    if (newStatus === this.order.status) {
      this.messageService.add({
        severity: 'info',
        summary: 'No Change',
        detail: 'Status is already set to ' + newStatus
      });
      return;
    }

    this.loading = true;
    this.tailorApi.updateOrderStatus(this.orderId, newStatus).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Order status updated successfully'
        });
        this.loading = false;
        this.router.navigate(['/admin/orders/details'], { queryParams: { id: this.orderId } });
      },
      error: (error) => {
        console.error('Error updating status:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error.error?.message || 'Failed to update order status'
        });
        this.loading = false;
      }
    });
  }

  cancel() {
    this.router.navigate(['/tailor-orders/view'], { queryParams: { id: this.orderId } });
  }
}
