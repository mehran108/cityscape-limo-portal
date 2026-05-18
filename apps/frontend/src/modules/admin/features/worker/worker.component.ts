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
import { TooltipModule } from 'primeng/tooltip';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

@Component({
  selector: 'app-worker',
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
    TooltipModule,
    ConfirmDialogModule
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './worker.component.html',
  styleUrl: './worker.component.css'
})
export class WorkerComponent implements OnInit {
  workers: any[] = [];
  filteredWorkers: any[] = [];
  loading = false;
  searchTerm = '';

  totalWorkers = 0;
  activeWorkers = 0;
  totalEarnings = 0;
  avgEarnings = 0;

  constructor(
    private tailorApi: TailorApiService,
    private router: Router,
    private messageService: MessageService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit() {
    this.loadWorkers();
  }

  loadWorkers() {
    this.loading = true;
    this.tailorApi.getWorkers().subscribe({
      next: (data) => {
        this.workers = data;
        this.filteredWorkers = data;
        this.calculateStats();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading workers:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load workers'
        });
        this.loading = false;
      }
    });
  }
  
  calculateStats() {
    this.totalWorkers = this.workers.length;
    this.activeWorkers = this.workers.filter((w: any) => w.is_active).length;
    this.totalEarnings = this.workers.reduce((sum: number, w: any) => {
      return sum + (w.total_earnings || 0);
    }, 0);
    this.avgEarnings = this.totalWorkers > 0 ? Math.round(this.totalEarnings / this.totalWorkers) : 0;
  }

  onSearch() {
    this.loadWorkers();
  }

  filterWorkers() {
    const term = this.searchTerm.toLowerCase();
    this.filteredWorkers = term
      ? this.workers.filter(w =>
          w.name?.toLowerCase().includes(term) ||
          w.phone?.toLowerCase().includes(term)
        )
      : [...this.workers];
  }

  addWorker() {
    this.router.navigate(['/admin/workers/form']);
  }

  editWorker(worker: any) {
    this.router.navigate(['/admin/workers/form'], { queryParams: { id: worker.id } });
  }

  viewRates(worker: any) {
    this.router.navigate(['/admin/workers/rates'], { queryParams: { workerId: worker.id } });
  }

  viewEarnings(worker: any) {
    this.router.navigate(['/admin/payments/worker'], { queryParams: { workerId: worker.id } });
  }

  toggleStatus(worker: any) {
    this.confirmationService.confirm({
      message: `Are you sure you want to ${worker.is_active ? 'deactivate' : 'activate'} ${worker.name}?`,
      header: 'Confirm',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.tailorApi.updateWorker(worker.id, { is_active: !worker.is_active }).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: `Worker ${worker.is_active ? 'deactivated' : 'activated'} successfully`
            });
            this.loadWorkers();
          },
          error: (error) => {
            console.error('Error updating worker:', error);
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Failed to update worker status'
            });
          }
        });
      }
    });
  }

  deleteWorker(worker: any) {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete ${worker.name}?`,
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.tailorApi.deleteWorker(worker.id).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Worker deleted successfully'
            });
            this.loadWorkers();
          },
          error: (error) => {
            console.error('Error deleting worker:', error);
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Failed to delete worker'
            });
          }
        });
      }
    });
  }
}
