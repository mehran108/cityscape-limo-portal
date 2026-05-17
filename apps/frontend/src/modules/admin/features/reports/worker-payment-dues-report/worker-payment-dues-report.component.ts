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
  selector: 'app-worker-payment-dues-report',
  standalone: true,
  imports: [CommonModule, CardModule, TableModule, ButtonModule, TagModule, InputTextModule, ToastModule],
  providers: [MessageService],
  template: `
    <div class="report-container">
      <p-toast></p-toast>
      
      <div class="card-header">
        <div class="header-title">
          <i class="pi pi-money-bill"></i>
          <h2>Worker Payment Dues Report</h2>
        </div>
        <button pButton icon="pi pi-refresh" label="Refresh" 
                class="p-button-outlined" (click)="loadReport()" [loading]="loading"></button>
      </div>

      <p-card>
        <!-- Summary Section -->
        <div class="summary-section">
          <div class="summary-card total">
            <div class="summary-icon"><i class="pi pi-users"></i></div>
            <div class="summary-content">
              <div class="summary-label">Workers with Dues</div>
              <div class="summary-value">{{ workersWithDues }}</div>
            </div>
          </div>
          <div class="summary-card earned">
            <div class="summary-icon"><i class="pi pi-wallet"></i></div>
            <div class="summary-content">
              <div class="summary-label">Total Earned</div>
              <div class="summary-value">₨{{ totalEarned | number:'1.2-2' }}</div>
            </div>
          </div>
          <div class="summary-card paid">
            <div class="summary-icon"><i class="pi pi-check-circle"></i></div>
            <div class="summary-content">
              <div class="summary-label">Total Paid</div>
              <div class="summary-value">₨{{ totalPaid | number:'1.2-2' }}</div>
            </div>
          </div>
          <div class="summary-card due">
            <div class="summary-icon"><i class="pi pi-exclamation-circle"></i></div>
            <div class="summary-content">
              <div class="summary-label">Total Due</div>
              <div class="summary-value">₨{{ totalDue | number:'1.2-2' }}</div>
            </div>
          </div>
        </div>

        <!-- Data Table -->
        <div class="table-section">
          <h3>Payment Due Details</h3>
          <p-table [value]="duesData" [loading]="loading" [paginator]="true" [rows]="15"
                   responsiveLayout="scroll" [globalFilterFields]="['worker_name', 'phone']" #dt>
            <ng-template pTemplate="caption">
              <div class="table-header">
                <span class="p-input-icon-left" style="width: 100%; max-width: 400px;">
                  <i class="pi pi-search"></i>
                  <input pInputText type="text" 
                         (input)="dt.filterGlobal($any($event.target).value, 'contains')"
                         placeholder="Search workers..." 
                         style="width: 100%; padding-left: 2.5rem;" />
                </span>
              </div>
            </ng-template>
            <ng-template pTemplate="header">
              <tr>
                <th>Worker Name</th>
                <th>Phone</th>
                <th class="text-right">Total Earned</th>
                <th class="text-right">Total Paid</th>
                <th class="text-right">Balance Due</th>
                <th>Status</th>
              </tr>
            </ng-template>
            <ng-template pTemplate="body" let-worker>
              <tr>
                <td><strong>{{ worker.worker_name || '-' }}</strong></td>
                <td>{{ worker.phone || '-' }}</td>
                <td class="text-right">₨{{ (worker.total_earned || 0) | number:'1.2-2' }}</td>
                <td class="text-right">₨{{ (worker.total_paid || 0) | number:'1.2-2' }}</td>
                <td class="text-right"><strong>₨{{ (worker.balance_due || 0) | number:'1.2-2' }}</strong></td>
                <td>
                  <p-tag [value]="worker.balance_due > 5000 ? 'High' : worker.balance_due > 2000 ? 'Medium' : 'Low'"
                         [severity]="worker.balance_due > 5000 ? 'danger' : worker.balance_due > 2000 ? 'warn' : 'success'"></p-tag>
                </td>
              </tr>
            </ng-template>
            <ng-template pTemplate="emptymessage">
              <tr>
                <td colspan="6" class="text-center">No outstanding payments</td>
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
    .summary-section {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem; margin-bottom: 2rem;
    }
    .summary-card {
      display: flex; align-items: center; gap: 1rem; padding: 1.5rem;
      color: white; border-radius: 12px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }
    .summary-card.total { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
    .summary-card.earned { background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); }
    .summary-card.paid { background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); }
    .summary-card.due { background: linear-gradient(135deg, #fa709a 0%, #fee140 100%); }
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
export class WorkerPaymentDuesReportComponent implements OnInit {
  loading = false;
  duesData: any[] = [];
  workersWithDues = 0;
  totalEarned = 0;
  totalPaid = 0;
  totalDue = 0;

  constructor(
    private reportsApi: ReportsApiService,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.loadReport();
  }

  loadReport() {
    this.loading = true;
    this.reportsApi.getWorkerPaymentDueReport().subscribe({
      next: (data) => {
        // Backend already filters for balance_due > 0
        this.duesData = data;
        this.calculateTotals();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading worker payment dues:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load worker payment dues report'
        });
        this.loading = false;
      }
    });
  }

  calculateTotals() {
    try {
      this.workersWithDues = (this.duesData || []).length;
      
      this.totalEarned = (this.duesData || []).reduce((sum, item) => {
        const val = Number(item?.total_earned);
        return sum + (isNaN(val) ? 0 : val);
      }, 0);
      
      this.totalPaid = (this.duesData || []).reduce((sum, item) => {
        const val = Number(item?.total_paid);
        return sum + (isNaN(val) ? 0 : val);
      }, 0);
      
      this.totalDue = (this.duesData || []).reduce((sum, item) => {
        const val = Number(item?.balance_due);
        return sum + (isNaN(val) ? 0 : val);
      }, 0);
    } catch (error) {
      console.error('Error calculating totals:', error);
      this.workersWithDues = 0;
      this.totalEarned = 0;
      this.totalPaid = 0;
      this.totalDue = 0;
    }
  }
}
