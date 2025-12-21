import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ReportsApiService } from '../../../../../services/reports-api.service';

@Component({
  selector: 'app-customer-dues-report',
  standalone: true,
  imports: [CommonModule, CardModule, TableModule, ButtonModule, TagModule, ToastModule],
  providers: [MessageService],
  template: `
    <div class="report-container">
      <p-toast></p-toast>
      
      <div class="card-header">
        <div class="header-title">
          <i class="pi pi-users"></i>
          <h2>Customer Due Report</h2>
        </div>
        <button pButton icon="pi pi-refresh" label="Refresh" 
                class="p-button-outlined" (click)="loadReport()" [loading]="loading"></button>
      </div>

      <p-card>
        <div class="summary-section">
          <div class="summary-item">
            <span class="label">Total Customers with Dues:</span>
            <span class="value">{{ duesData.length }}</span>
          </div>
          <div class="summary-item">
            <span class="label">Total Amount Due:</span>
            <span class="value total-due">₨{{ totalDue | number:'1.2-2' }}</span>
          </div>
        </div>

        <p-table [value]="duesData" [loading]="loading" [paginator]="true" [rows]="15"
                 responsiveLayout="scroll" [globalFilterFields]="['customer_name', 'phone']"
                 #dt>
          <ng-template pTemplate="caption">
            <div class="table-header">
              <span class="p-input-icon-left">
                <i class="pi pi-search"></i>
                <input pInputText type="text" (input)="dt.filterGlobal($any($event.target).value, 'contains')"
                       placeholder="Search by name or phone" />
              </span>
            </div>
          </ng-template>
          <ng-template pTemplate="header">
            <tr>
              <th>Customer Name</th>
              <th>Phone</th>
              <th class="text-right">Total Orders</th>
              <th class="text-right">Total Paid</th>
              <th class="text-right">Balance Due</th>
              <th>Status</th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-customer>
            <tr>
              <td><strong>{{ customer.customer_name }}</strong></td>
              <td>{{ customer.phone }}</td>
              <td class="text-right">₨{{ customer.total_order_amount | number:'1.2-2' }}</td>
              <td class="text-right">₨{{ customer.total_paid | number:'1.2-2' }}</td>
              <td class="text-right"><strong>₨{{ customer.balance_due | number:'1.2-2' }}</strong></td>
              <td>
                <p-tag [value]="customer.balance_due > 10000 ? 'High' : customer.balance_due > 5000 ? 'Medium' : 'Low'"
                       [severity]="customer.balance_due > 10000 ? 'danger' : customer.balance_due > 5000 ? 'warn' : 'info'"></p-tag>
              </td>
            </tr>
          </ng-template>
        </p-table>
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
    .summary-section {
      display: flex; gap: 2rem; padding: 1.5rem; background: #f9fafb;
      border-radius: 8px; margin-bottom: 1.5rem; flex-wrap: wrap;
    }
    .summary-item { display: flex; flex-direction: column; gap: 0.5rem; }
    .summary-item .label { font-size: 0.875rem; color: #6b7280; font-weight: 500; }
    .summary-item .value { font-size: 1.5rem; font-weight: 700; color: #1f2937; }
    .summary-item .value.total-due { color: #dc2626; }
    .table-header { padding: 1rem 0; }
    .text-right { text-align: right !important; }
  `]
})
export class CustomerDuesReportComponent implements OnInit {
  loading = false;
  duesData: any[] = [];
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
    this.reportsApi.getCustomerDueReport().subscribe({
      next: (data) => {
        this.duesData = data;
        this.totalDue = data.reduce((sum: number, item: any) => sum + Number(item.balance_due), 0);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error:', error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load report' });
        this.loading = false;
      }
    });
  }
}
