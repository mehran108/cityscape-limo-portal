import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { TailorApiService } from '../../../../services/tailor-api.service';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-task-assignment',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardModule,
    ButtonModule,
    ToastModule,
    DropdownModule,
    CalendarModule,
    TableModule
  ],
  providers: [MessageService],
  templateUrl: './task-assignment.component.html',
  styleUrl: './task-assignment.component.css'
})
export class TaskAssignmentComponent implements OnInit {
  assignmentForm!: FormGroup;
  orderId!: number;
  order: any = null;
  orderItems: any[] = [];
  workers: any[] = [];
  taskTypes: any[] = [];
  loading = false;

  constructor(
    private fb: FormBuilder,
    private tailorApi: TailorApiService,
    private router: Router,
    private route: ActivatedRoute,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.initForm();
    this.loadWorkers();
    this.loadTaskTypes();
    
    this.route.queryParams.subscribe(params => {
      if (params['orderId']) {
        this.orderId = +params['orderId'];
        this.loadOrder();
      }
    });
  }

  initForm() {
    this.assignmentForm = this.fb.group({
      assignments: this.fb.array([])
    });
  }

  get assignments(): FormArray {
    return this.assignmentForm.get('assignments') as FormArray;
  }

  createAssignmentForm(orderItem: any): FormGroup {
    return this.fb.group({
      order_item: [orderItem, Validators.required],
      task_type: ['', Validators.required],
      worker: [null, Validators.required],
      assigned_date: [new Date(), Validators.required],
      notes: ['']
    });
  }

  loadOrder() {
    this.loading = true;
    this.tailorApi.getTailorOrder(this.orderId).subscribe({
      next: (order) => {
        this.order = order;
        this.loadOrderItems();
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

  loadOrderItems() {
    this.tailorApi.getOrderItemsByOrder(this.orderId).subscribe({
      next: (items: any) => {
        this.orderItems = items;
        // Create assignment forms for each item
        items.forEach((item: any) => {
          this.assignments.push(this.createAssignmentForm(item));
        });
        this.loading = false;
      },
      error: (error: any) => {
        console.error('Error loading order items:', error);
        this.loading = false;
      }
    });
  }

  loadWorkers() {
    this.tailorApi.getWorkers(false).subscribe({
      next: (workers: any) => {
        const activeWorkers = workers.filter((w: any) => w.is_active);
        this.workers = workers.map((w: any) => ({
          label: `${w.name} - ${w.skill || 'General'}`,
          value: w
        }));
      },
      error: (error: any) => {
        console.error('Error loading workers:', error);
      }
    });
  }

  loadTaskTypes() {
    this.tailorApi.getTaskTypes().subscribe({
      next: (taskTypes) => {
        this.taskTypes = taskTypes.map((tt: any) => ({
          label: tt.name,
          value: tt.name
        }));
      },
      error: (error) => {
        console.error('Error loading task types:', error);
      }
    });
  }

  onSubmit() {
    if (this.assignmentForm.invalid) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validation Error',
        detail: 'Please fill all assignment details'
      });
      return;
    }

    this.loading = true;
    const assignments = this.assignmentForm.value.assignments;

    const assignmentPromises = assignments.map((assignment: any) => {
      const assignmentData = {
        order_item: { id: assignment.order_item.id },
        task_type: assignment.task_type,
        worker: { id: assignment.worker.id },
        assigned_date: assignment.assigned_date,
        status: 'ASSIGNED',
        notes: assignment.notes
      };

      return this.tailorApi.createTaskAssignment(assignmentData).toPromise();
    });

    Promise.all(assignmentPromises).then(() => {
      this.messageService.add({
        severity: 'success',
        summary: 'Success',
        detail: 'Tasks assigned successfully'
      });
      this.loading = false;
      this.router.navigate(['/admin/orders/details'], { queryParams: { id: this.orderId } });
    }).catch(error => {
      console.error('Error assigning tasks:', error);
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Failed to assign some tasks'
      });
      this.loading = false;
    });
  }

  cancel() {
    this.router.navigate(['/tailor-orders/view'], { queryParams: { id: this.orderId } });
  }
}
