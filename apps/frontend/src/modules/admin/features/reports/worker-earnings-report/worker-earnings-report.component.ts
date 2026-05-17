import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { DropdownModule } from 'primeng/dropdown';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ReportsApiService } from '../../../../../services/reports-api.service';

@Component({
  selector: 'app-worker-earnings-report',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    TableModule,
    ButtonModule,
    CalendarModule,
    DropdownModule,
    ToastModule
  ],
  providers: [MessageService],
  template: `
    <div class="report-container">
      <p-toast></p-toast>
      
      <div class="card-header">
        <div class="header-title">
          <i class="pi pi-wallet"></i>
          <h2>Worker Earnings Report</h2>
        </div>
        <button pButton icon="pi pi-download" label="Export" 
                class="p-button-outlined" (click)="exportData()"></button>
      </div>

      <p-card>
        <!-- Filters -->
        <div class="filters-section">
          <div class="filter-group">
            <label>Start Date</label>
            <p-calendar [(ngModel)]="startDate" dateFormat="yy-mm-dd" 
                        [showIcon]="true" appendTo="body"></p-calendar>
          </div>
          
          <div class="filter-group">
            <label>End Date</label>
            <p-calendar [(ngModel)]="endDate" dateFormat="yy-mm-dd" 
                        [showIcon]="true" appendTo="body"></p-calendar>
          </div>
          
          <div class="filter-actions">
            <button pButton label="Apply" icon="pi pi-filter" 
                    (click)="loadReport()" [loading]="loading"></button>
            <button pButton label="Clear" icon="pi pi-filter-slash" 
                    class="p-button-outlined" (click)="clearFilters()"></button>
          </div>
        </div>

        <!-- Summary Section -->
        <div class="summary-section">
          <div class="summary-card">
            <div class="summary-icon"><i class="pi pi-users"></i></div>
            <div class="summary-content">
              <div class="summary-label">Total Workers</div>
              <div class="summary-value">{{ earningsData.length }}</div>
            </div>
          </div>
          <div class="summary-card">
            <div class="summary-icon"><i class="pi pi-briefcase"></i></div>
            <div class="summary-content">
              <div class="summary-label">Total Tasks</div>
              <div class="summary-value">{{ totalTasks || 0 }}</div>
            </div>
          </div>
          <div class="summary-card">
            <div class="summary-icon"><i class="pi pi-wallet"></i></div>
            <div class="summary-content">
              <div class="summary-label">Total Earnings</div>
              <div class="summary-value">₨{{ (totalEarnings || 0) | number:'1.2-2' }}</div>
            </div>
          </div>
        </div>

        <!-- Data Table -->
        <div class="table-section">
          <h3>Worker Earnings Details</h3>
          <p-table [value]="earningsData" [loading]="loading" 
                   [paginator]="true" [rows]="15" responsiveLayout="scroll"
                   [globalFilterFields]="['worker_name', 'phone']" #dt>
            <ng-template pTemplate="caption">
              <div class="table-header">
                <span class="p-input-icon-left" style="width: 100%; max-width: 400px;">
                  <i class="pi pi-search"></i>
                  <input pInputText type="text" 
                         (input)="dt.filterGlobal($any($event.target).value, 'contains')"
                         placeholder="Search workers.." 
                         style="width: 100%; padding-left: 2.5rem;" />
                </span>
              </div>
            </ng-template>
            <ng-template pTemplate="header">
              <tr>
                <th>Worker Name</th>
                <th>Phone</th>
                <th class="text-right">Tasks Completed</th>
                <th class="text-right">Total Earnings</th>
              </tr>
            </ng-template>
            <ng-template pTemplate="body" let-item>
              <tr>
                <td><strong>{{ item.workerName || '-' }}</strong></td>
                <td>{{ item.phone || '-' }}</td>
                <td class="text-right">{{ item.tasksCompleted || 0 }}</td>
                <td class="text-right"><strong>₨{{ (item.totalEarned || 0) | number:'1.2-2' }}</strong></td>
              </tr>
            </ng-template>
            <ng-template pTemplate="emptymessage">
              <tr>
                <td colspan="4" class="text-center">No data available</td>
              </tr>
            </ng-template>
          </p-table>
        </div>
      </p-card>
    </div>
  `,
  styles: [`
    :host { display: block; padding: 1rem; }
    .report-container { max-width: 1400px; margin: 0 auto; }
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
    .filters-section {
      display: flex; gap: 1rem; margin-bottom: 2rem; flex-wrap: wrap; align-items: flex-end;
    }
    .filter-group { display: flex; flex-direction: column; gap: 0.5rem; min-width: 200px; }
    .filter-group label { font-weight: 600; color: #4b5563; font-size: 0.875rem; }
    .filter-actions { display: flex; gap: 0.5rem; }
    .summary-section {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem; margin-bottom: 2rem;
    }
    .summary-card {
      display: flex; align-items: center; gap: 1rem; padding: 1.5rem;
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      color: white; border-radius: 12px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }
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
    .text-right { text-align: right !important; }
    .text-center { text-align: center !important; }
  `]
})
export class WorkerEarningsReportComponent implements OnInit {
  loading = false;
  startDate: Date | null = null;
  endDate: Date | null = null;
  
  earningsData: any[] = [];
  totalTasks = 0;
  totalEarnings = 0;

  constructor(
    private reportsApi: ReportsApiService,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.endDate = new Date();
    this.startDate = new Date();
    this.startDate.setDate(this.startDate.getDate() - 30);
    this.loadReport();
  }

  loadReport() {
    this.loading = true;
    const startDateStr = this.startDate ? this.formatDate(this.startDate) : undefined;
    const endDateStr = this.endDate ? this.formatDate(this.endDate) : undefined;

    this.reportsApi.getWorkerEarningsReport(startDateStr, endDateStr).subscribe({
      next: (data) => {
        this.earningsData = data;
        this.calculateTotals();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading worker earnings:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load worker earnings report'
        });
        this.loading = false;
      }
    });
  }

  calculateTotals() {
    try {
      this.totalTasks = (this.earningsData || []).reduce((sum, item) => {
        const val = Number(item?.tasksCompleted);
        return sum + (isNaN(val) ? 0 : val);
      }, 0);
      
      this.totalEarnings = (this.earningsData || []).reduce((sum, item) => {
        const val = Number(item?.totalEarned);
        return sum + (isNaN(val) ? 0 : val);
      }, 0);
    } catch (error) {
      console.error('Error calculating totals:', error);
      this.totalTasks = 0;
      this.totalEarnings = 0;
    }
  }

  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  clearFilters() {
    this.startDate = null;
    this.endDate = null;
    this.loadReport();
  }

  exportData() {
    this.messageService.add({
      severity: 'info',
      summary: 'Export',
      detail: 'Export functionality coming soon'
    });
  }
}
