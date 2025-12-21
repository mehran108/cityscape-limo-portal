import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ReportsApiService } from '../../../../../services/reports-api.service';

@Component({
  selector: 'app-pending-work-report',
  standalone: true,
  imports: [CommonModule, CardModule, TableModule, ButtonModule, TagModule, InputTextModule, ToastModule],
  providers: [MessageService],
  template: `
    <div class="report-container">
      <p-toast></p-toast>
      
      <div class="card-header">
        <div class="header-title">
          <i class="pi pi-clock"></i>
          <h2>Pending Work Report</h2>
        </div>
        <button pButton icon="pi pi-refresh" label="Refresh" 
                class="p-button-outlined" (click)="loadReport()" [loading]="loading"></button>
      </div>

      <p-card>
        <!-- Summary Section -->
        <div class="summary-section">
          <div class="summary-card assigned">
            <div class="summary-icon"><i class="pi pi-file"></i></div>
            <div class="summary-content">
              <div class="summary-label">Assigned Tasks</div>
              <div class="summary-value">{{ assignedCount }}</div>
            </div>
          </div>
          <div class="summary-card progress">
            <div class="summary-icon"><i class="pi pi-spin pi-spinner"></i></div>
            <div class="summary-content">
              <div class="summary-label">In Progress</div>
              <div class="summary-value">{{ inProgressCount }}</div>
            </div>
          </div>
          <div class="summary-card total">
            <div class="summary-icon"><i class="pi pi-list"></i></div>
            <div class="summary-content">
              <div class="summary-label">Total Pending</div>
              <div class="summary-value">{{ pendingData.length }}</div>
            </div>
          </div>
        </div>

        <!-- Data Table -->
        <div class="table-section">
          <h3>Pending Tasks Details</h3>
          <p-table [value]="pendingData" [loading]="loading" [paginator]="true" [rows]="15"
                   responsiveLayout="scroll" 
                   [globalFilterFields]="['order_number', 'customer_name', 'worker_name', 'garment_type']" #dt>
            <ng-template pTemplate="caption">
              <div class="table-header">
                <span class="p-input-icon-left" style="width: 100%; max-width: 400px;">
                  <i class="pi pi-search"></i>
                  <input pInputText type="text" 
                         (input)="dt.filterGlobal($any($event.target).value, 'contains')"
                         placeholder="Search tasks..." 
                         style="width: 100%; padding-left: 2.5rem;" />
                </span>
              </div>
            </ng-template>
            <ng-template pTemplate="header">
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Garment</th>
                <th>Task Type</th>
                <th>Worker</th>
                <th>Status</th>
                <th>Assigned Date</th>
                <th>Delivery Date</th>
              </tr>
            </ng-template>
            <ng-template pTemplate="body" let-task>
              <tr>
                <td><strong>{{ task.order_number }}</strong></td>
                <td>
                  <div>{{ task.customer_name }}</div>
                  <small style="color: #6b7280;">{{ task.customer_phone }}</small>
                </td>
                <td>{{ task.garment_type }} ({{ task.quantity }})</td>
                <td>{{ task.task_type }}</td>
                <td>{{ task.worker_name }}</td>
                <td>
                  <p-tag [value]="task.task_status === 'ASSIGNED' ? 'Assigned' : 'In Progress'"
                         [severity]="task.task_status === 'ASSIGNED' ? 'info' : 'warn'"></p-tag>
                </td>
                <td>{{ task.assigned_at | date:'short' }}</td>
                <td>
                  <span [ngClass]="{'overdue': isOverdue(task.delivery_date)}">
                    {{ task.delivery_date | date:'mediumDate' }}
                  </span>
                </td>
              </tr>
            </ng-template>
            <ng-template pTemplate="emptymessage">
              <tr>
                <td colspan="8" class="text-center">No pending tasks</td>
              </tr>
            </ng-template>
          </p-table>
        </div>
      </p-card>
    </div>
  `,
  styles: [`
    :host { display: block; padding: 1rem; }
    .report-container { max-width: 1600px; margin: 0 auto; }
    .card-header {
      display: flex; justify-content: space-between; align-items: center;
      padding: 2rem 2rem; background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
      color: white; border-radius: 0; margin-bottom: 1.5rem;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      border-bottom: 3px solid #3b82f6;
    }
    .header-title { display: flex; align-items: center; gap: 1rem; }
    .header-title i { 
      font-size: 2rem; background: rgba(59, 130, 246, 0.2);
      padding: 0.75rem; border-radius: 8px; color: #3b82f6;
    }
    .header-title h2 { margin: 0; font-size: 1.75rem; font-weight: 600; letter-spacing: -0.02em; }
    .card-header button {
      background: rgba(255, 255, 255, 0.1); border-color: rgba(255, 255, 255, 0.3);
      transition: all 0.3s ease;
    }
    .card-header button:hover {
      background: rgba(255, 255, 255, 0.2); border-color: rgba(255, 255, 255, 0.5);
      transform: translateY(-2px);
    }
    .summary-section {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem; margin-bottom: 2rem;
    }
    .summary-card {
      display: flex; align-items: center; gap: 1rem; padding: 1.5rem;
      color: white; border-radius: 12px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }
    .summary-card.assigned { background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); }
    .summary-card.progress { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); }
    .summary-card.total { background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); }
    .summary-icon {
      width: 60px; height: 60px; border-radius: 12px;
      display: flex; align-items: center; justify-content: center;
      font-size: 1.75rem; background: rgba(255, 255, 255, 0.2);
    }
    .summary-content { flex: 1; }
    .summary-label { font-size: 0.875rem; opacity: 0.9; margin-bottom: 0.25rem; font-weight: 500; }
    .summary-value { font-size: 1.75rem; font-weight: 700; }
    .table-section h3 {
      margin: 0 0 1.5rem 0; color: #1f2937; font-size: 1.25rem; font-weight: 600;
      display: flex; align-items: center; gap: 0.5rem;
    }
    .table-section h3::before {
      content: ''; display: inline-block; width: 4px; height: 24px;
      background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
      border-radius: 2px;
    }
    .table-header { padding: 1rem 0; display: flex; justify-content: flex-start; }
    .p-input-icon-left > i { left: 0.75rem; }
    .p-input-icon-left > input { padding-left: 2.5rem; }
    .text-center { text-align: center !important; }
    .overdue { color: #dc2626; font-weight: 600; }
    small { display: block; }
  `]
})
export class PendingWorkReportComponent implements OnInit {
  loading = false;
  pendingData: any[] = [];
  assignedCount = 0;
  inProgressCount = 0;

  constructor(
    private reportsApi: ReportsApiService,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.loadReport();
  }

  loadReport() {
    this.loading = true;
    this.reportsApi.getPendingWorkReport().subscribe({
      next: (data) => {
        this.pendingData = data;
        this.calculateCounts();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading pending work:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load pending work report'
        });
        this.loading = false;
      }
    });
  }

  calculateCounts() {
    this.assignedCount = this.pendingData.filter(task => task.task_status === 'ASSIGNED').length;
    this.inProgressCount = this.pendingData.filter(task => task.task_status === 'IN_PROGRESS').length;
  }

  isOverdue(deliveryDate: string): boolean {
    return new Date(deliveryDate) < new Date();
  }
}
