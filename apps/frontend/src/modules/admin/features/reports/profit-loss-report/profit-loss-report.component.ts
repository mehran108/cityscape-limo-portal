import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { ChartModule } from 'primeng/chart';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ReportsApiService } from '../../../../../services/reports-api.service';

@Component({
  selector: 'app-profit-loss-report',
  standalone: true,
  imports: [CommonModule, FormsModule, CardModule, TableModule, ButtonModule, CalendarModule, ChartModule, ToastModule],
  providers: [MessageService],
  template: `
    <div class="report-container">
      <p-toast></p-toast>
      
      <div class="card-header">
        <div class="header-title">
          <i class="pi pi-chart-bar"></i>
          <h2>Profit & Loss Report</h2>
        </div>
      </div>

      <p-card>
        <div class="filters-section">
          <div class="filter-group">
            <label>Start Date</label>
            <p-calendar [(ngModel)]="startDate" dateFormat="yy-mm-dd" [showIcon]="true" appendTo="body"></p-calendar>
          </div>
          <div class="filter-group">
            <label>End Date</label>
            <p-calendar [(ngModel)]="endDate" dateFormat="yy-mm-dd" [showIcon]="true" appendTo="body"></p-calendar>
          </div>
          <div class="filter-actions">
            <button pButton label="Apply" icon="pi pi-filter" (click)="loadReport()" [loading]="loading"></button>
          </div>
        </div>

        <div class="pl-summary">
          <div class="pl-card revenue">
            <div class="pl-icon"><i class="pi pi-arrow-up"></i></div>
            <div class="pl-content">
              <div class="pl-label">Customer Payments</div>
              <div class="pl-value">₨{{ profitLoss?.customer_payments | number:'1.2-2' }}</div>
            </div>
          </div>
          
          <div class="pl-card expense">
            <div class="pl-icon"><i class="pi pi-arrow-down"></i></div>
            <div class="pl-content">
              <div class="pl-label">Worker Payments</div>
              <div class="pl-value">₨{{ profitLoss?.worker_payments | number:'1.2-2' }}</div>
            </div>
          </div>
          
          <div class="pl-card expense">
            <div class="pl-icon"><i class="pi pi-arrow-down"></i></div>
            <div class="pl-content">
              <div class="pl-label">Business Expenses</div>
              <div class="pl-value">₨{{ profitLoss?.expenses | number:'1.2-2' }}</div>
            </div>
          </div>
          
          <div class="pl-card profit" [class.loss]="(profitLoss?.net_profit || 0) < 0">
            <div class="pl-icon"><i class="pi pi-check-circle"></i></div>
            <div class="pl-content">
              <div class="pl-label">Net Profit</div>
              <div class="pl-value">₨{{ profitLoss?.net_profit | number:'1.2-2' }}</div>
            </div>
          </div>
        </div>

        <div class="chart-section">
          <h3>Financial Breakdown</h3>
          <p-chart type="doughnut" [data]="chartData" [options]="chartOptions" [style]="{'max-height': '400px'}"></p-chart>
        </div>

        <div *ngIf="detailedReport" class="breakdown-section">
          <h3>Expense Breakdown</h3>
          <p-table [value]="detailedReport.expense_breakdown">
            <ng-template pTemplate="header">
              <tr>
                <th>Category</th>
                <th class="text-right">Count</th>
                <th class="text-right">Total Amount</th>
              </tr>
            </ng-template>
            <ng-template pTemplate="body" let-item>
              <tr>
                <td>{{ item.category }}</td>
                <td class="text-right">{{ item.count }}</td>
                <td class="text-right">₨{{ item.total | number:'1.2-2' }}</td>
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
      display: flex; justify-content: space-between; align-items: center; padding: 2rem 2rem;
      background: linear-gradient(135deg, #1e293b 0%, #334155 100%); color: white;
      border-radius: 0; margin-bottom: 1.5rem;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      border-bottom: 3px solid #3b82f6;
    }
    .header-title { display: flex; align-items: center; gap: 1rem; }
    .header-title i { 
      font-size: 2rem;
      background: rgba(59, 130, 246, 0.2);
      padding: 0.75rem;
      border-radius: 8px;
      color: #3b82f6;
    }
    .header-title h2 { margin: 0; font-size: 1.75rem; font-weight: 600; letter-spacing: -0.02em; }
    .card-header button {
      background: rgba(255, 255, 255, 0.1);
      border-color: rgba(255, 255, 255, 0.3);
      transition: all 0.3s ease;
    }
    .card-header button:hover {
      background: rgba(255, 255, 255, 0.2);
      border-color: rgba(255, 255, 255, 0.5);
      transform: translateY(-2px);
    }
    .filters-section {
      display: flex; gap: 1rem; margin-bottom: 2rem; flex-wrap: wrap; align-items: flex-end;
    }
    .filter-group { display: flex; flex-direction: column; gap: 0.5rem; min-width: 200px; }
    .filter-group label { font-weight: 600; color: #4b5563; font-size: 0.875rem; }
    .filter-actions { display: flex; gap: 0.5rem; }
    .pl-summary {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem; margin-bottom: 2rem;
    }
    .pl-card {
      display: flex; align-items: center; gap: 1rem; padding: 1.5rem;
      border-radius: 12px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    }
    .pl-card.revenue { background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); color: white; }
    .pl-card.expense { background: linear-gradient(135deg, #fa709a 0%, #fee140 100%); color: white; }
    .pl-card.profit { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; }
    .pl-card.loss { background: linear-gradient(135deg, #eb3349 0%, #f45c43 100%); }
    .pl-icon {
      width: 60px; height: 60px; border-radius: 12px; display: flex;
      align-items: center; justify-content: center; font-size: 1.75rem;
      background: rgba(255, 255, 255, 0.2);
    }
    .pl-content { flex: 1; }
    .pl-label { font-size: 0.875rem; opacity: 0.9; margin-bottom: 0.25rem; font-weight: 500; }
    .pl-value { font-size: 1.75rem; font-weight: 700; }
    .chart-section { margin-bottom: 2rem; padding: 1.5rem; background: #f9fafb; border-radius: 12px; }
    .chart-section h3 { margin: 0 0 1rem 0; color: #1f2937; font-size: 1.25rem; font-weight: 600; }
    .breakdown-section { margin-top: 2rem; }
    .breakdown-section h3 { margin: 0 0 1rem 0; color: #1f2937; font-size: 1.25rem; font-weight: 600; }
    .text-right { text-align: right !important; }
  `]
})
export class ProfitLossReportComponent implements OnInit {
  loading = false;
  startDate: Date | null = null;
  endDate: Date | null = null;
  profitLoss: any = null;
  detailedReport: any = null;
  chartData: any;
  chartOptions: any;

  constructor(private reportsApi: ReportsApiService, private messageService: MessageService) {
    this.initializeChart();
  }

  ngOnInit() {
    this.loadReport();
  }

  initializeChart() {
    this.chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom' }
      }
    };
  }

  loadReport() {
    this.loading = true;
    const startDateStr = this.startDate ? this.formatDate(this.startDate) : undefined;
    const endDateStr = this.endDate ? this.formatDate(this.endDate) : undefined;

    this.reportsApi.getDetailedProfitLossReport(startDateStr, endDateStr).subscribe({
      next: (data) => {
        this.profitLoss = data.summary;
        this.detailedReport = data;
        this.updateChart();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error:', error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load report' });
        this.loading = false;
      }
    });
  }

  updateChart() {
    this.chartData = {
      labels: ['Customer Payments', 'Worker Payments', 'Expenses'],
      datasets: [{
        data: [
          Number(this.profitLoss.customer_payments),
          Number(this.profitLoss.worker_payments),
          Number(this.profitLoss.expenses)
        ],
        backgroundColor: ['#10B981', '#F59E0B', '#EF4444']
      }]
    };
  }

  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
