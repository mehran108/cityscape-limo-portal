import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TailorApiService } from '../../../../../services/tailor-api.service';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { SelectModule } from 'primeng/select';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';
import { SkeletonModule } from 'primeng/skeleton';

@Component({
  selector: 'app-task-board',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    TableModule,
    ButtonModule,
    ToastModule,
    TagModule,
    SelectModule,
    ConfirmDialogModule,
    TooltipModule,
    SkeletonModule
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './task-board.component.html',
  styleUrl: './task-board.component.css'
})
export class TaskBoardComponent implements OnInit {
  tasks: any[] = [];
  loading = false;
  selectedWorker = '';
  selectedStatus = '';

  workers: any[] = [];

  workerOptions: any[] = [];

  statusOptions = [
    { label: 'All', value: '' },
    { label: 'Assigned', value: 'ASSIGNED' },
    { label: 'In Progress', value: 'IN_PROGRESS' },
    { label: 'Completed', value: 'COMPLETED' }
  ];

  taskStatusMap: any = {
    ASSIGNED: { severity: 'info', label: 'Assigned' },
    IN_PROGRESS: { severity: 'warn', label: 'In Progress' },
    COMPLETED: { severity: 'success', label: 'Completed' }
  };

  readonly COLUMNS = [
    { key: 'ASSIGNED',    label: 'Assigned',    icon: 'pi-inbox',   color: '#3b82f6' },
    { key: 'IN_PROGRESS', label: 'In Progress', icon: 'pi-spinner', color: '#f59e0b' },
    { key: 'COMPLETED',   label: 'Completed',   icon: 'pi-check',   color: '#10b981' },
  ];

  constructor(
    private tailorApi: TailorApiService,
    private router: Router,
    private messageService: MessageService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit() {
    this.loadWorkers();
    this.loadTasks();
  }

  loadWorkers() {
    this.tailorApi.getWorkers(false).subscribe({
      next: (workers: any) => {
        this.workers = workers;
        this.workerOptions = [
          { label: 'All Workers', value: '' },
          ...workers.map((w: any) => ({
            label: w.name,
            value: w.id.toString()
          }))
        ];
      },
      error: (error: any) => {
        console.error('Error loading workers:', error);
      }
    });
  }

  loadTasks() {
    this.loading = true;

    if (this.selectedWorker) {
      this.tailorApi.getTaskAssignmentsByWorker(+this.selectedWorker).subscribe({
        next: (data: any) => {
          this.tasks = this.filterByStatus(data);
          this.loading = false;
        },
        error: (error: any) => {
          this.handleError('Failed to load tasks', error);
        }
      });
    } else if (this.selectedStatus) {
      this.tailorApi.getTaskAssignmentsByStatus(this.selectedStatus).subscribe({
        next: (data: any) => {
          this.tasks = data;
          this.loading = false;
        },
        error: (error: any) => {
          this.handleError('Failed to load tasks', error);
        }
      });
    } else {
      this.tailorApi.getTaskAssignments().subscribe({
        next: (data: any) => {
          this.tasks = data;
          this.loading = false;
        },
        error: (error: any) => {
          this.handleError('Failed to load tasks', error);
        }
      });
    }
  }

  filterByStatus(tasks: any[]): any[] {
    if (!this.selectedStatus) return tasks;
    return tasks.filter(task => task.status === this.selectedStatus);
  }

  onWorkerChange() {
    this.loadTasks();
  }

  onStatusChange() {
    this.loadTasks();
  }

  updateTaskStatus(task: any, newStatus: string) {
    this.confirmationService.confirm({
      message: `Are you sure you want to mark this task as ${newStatus.toLowerCase().replace('_', ' ')}?`,
      header: 'Confirm Status Update',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        const updateData: any = { status: newStatus };
        
        if (newStatus === 'COMPLETED') {
          updateData.completed_date = new Date();
        }

        this.tailorApi.updateTaskStatus(task.id, updateData.status).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Task status updated successfully'
            });
            this.loadTasks();
          },
          error: (error: any) => {
            console.error('Error updating task status:', error);
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Failed to update task status'
            });
          }
        });
      }
    });
  }

  viewOrder(orderId: number) {
    this.router.navigate(['/admin/orders/details'], { queryParams: { id: orderId } });
  }

  deleteTask(task: any) {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete this task assignment for ${task.worker?.name || 'this worker'}? This action cannot be undone.`,
      header: 'Delete Task Assignment',
      icon: 'pi pi-exclamation-triangle',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.tailorApi.deleteTaskAssignment(task.id).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Task assignment deleted successfully'
            });
            this.loadTasks();
          },
          error: (error: any) => {
            console.error('Error deleting task:', error);
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Failed to delete task assignment'
            });
          }
        });
      }
    });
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

  getTaskAge(assignedDate: string): number {
    if (!assignedDate) return 0;
    try {
      const today = new Date();
      const assigned = new Date(assignedDate);
      if (isNaN(assigned.getTime())) return 0;
      const diffTime = today.getTime() - assigned.getTime();
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    } catch (error) {
      return 0;
    }
  }

  getTaskAgeSeverity(days: number): 'success' | 'warn' | 'danger' {
    if (days > 7) return 'danger';
    if (days > 3) return 'warn';
    return 'success';
  }

  getTotalTasks(): number {
    return this.tasks.length;
  }

  getAssignedCount(): number {
    return this.tasks.filter(t => t.status === 'ASSIGNED').length;
  }

  getInProgressCount(): number {
    return this.tasks.filter(t => t.status === 'IN_PROGRESS').length;
  }

  getCompletedCount(): number {
    return this.tasks.filter(t => t.status === 'COMPLETED').length;
  }

  getTasksForColumn(status: string): any[] {
    let filtered = this.tasks.filter(t => t.status === status);
    if (this.selectedWorker) {
      filtered = filtered.filter(t => t.worker?.id?.toString() === this.selectedWorker);
    }
    return filtered;
  }

  getDaysSeverityClass(days: number): string {
    if (days <= 2) return 'age-success';
    if (days <= 7) return 'age-warn';
    return 'age-danger';
  }

  moveTask(task: any, newStatus: string) {
    const prev = task.status;
    task.status = newStatus;
    this.tailorApi.updateTaskStatus(task.id, newStatus).subscribe({
      error: () => {
        task.status = prev;
        this.messageService.add({ severity: 'error', summary: 'Failed to update task', life: 3000 });
      }
    });
  }
}
