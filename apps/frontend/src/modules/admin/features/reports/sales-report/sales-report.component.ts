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
  selector: 'app-sales-report',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    TableModule,
    ButtonModule,
    CalendarModule,
    ChartModule,
    ToastModule
  ],
  providers: [MessageService],
  templateUrl: './sales-report.component.html',
  styleUrl: './sales-report.component.css'
})
export class SalesReportComponent implements OnInit {
  loading = false;
  startDate: Date | null = null;
  endDate: Date | null = null;
  
  salesData: any[] = [];
  chartData: any;
  chartOptions: any;
  
  totalOrders = 0;
  totalSales = 0;
  totalAdvance = 0;
  totalBalance = 0;

  constructor(
    private reportsApi: ReportsApiService,
    private messageService: MessageService
  ) {
    this.initializeChart();
  }

  ngOnInit() {
    // Set default date range (last 30 days)
    this.endDate = new Date();
    this.startDate = new Date();
    this.startDate.setDate(this.startDate.getDate() - 30);
    this.loadReport();
  }

  initializeChart() {
    this.chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top'
        },
        tooltip: {
          mode: 'index',
          intersect: false
        }
      },
      scales: {
        x: {
          display: true,
          title: {
            display: true,
            text: 'Date'
          }
        },
        y: {
          display: true,
          title: {
            display: true,
            text: 'Amount (₨)'
          },
          beginAtZero: true
        }
      }
    };
  }

  loadReport() {
    this.loading = true;
    const startDateStr = this.startDate ? this.formatDate(this.startDate) : undefined;
    const endDateStr = this.endDate ? this.formatDate(this.endDate) : undefined;

    this.reportsApi.getSalesReport(startDateStr, endDateStr).subscribe({
      next: (data) => {
        this.salesData = data;
        this.calculateTotals();
        this.updateChart();
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading sales report:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load sales report'
        });
        this.loading = false;
      }
    });
  }

  calculateTotals() {
    this.totalOrders = this.salesData.reduce((sum, item) => sum + Number(item.total_orders), 0);
    this.totalSales = this.salesData.reduce((sum, item) => sum + Number(item.total_sales), 0);
    this.totalAdvance = this.salesData.reduce((sum, item) => sum + Number(item.total_advance), 0);
    this.totalBalance = this.salesData.reduce((sum, item) => sum + Number(item.total_balance), 0);
  }

  updateChart() {
    const labels = this.salesData.map(item => this.formatDisplayDate(item.date));
    
    this.chartData = {
      labels: labels,
      datasets: [
        {
          label: 'Total Sales',
          data: this.salesData.map(item => Number(item.total_sales)),
          borderColor: '#4F46E5',
          backgroundColor: 'rgba(79, 70, 229, 0.1)',
          tension: 0.4,
          fill: true
        },
        {
          label: 'Advance Paid',
          data: this.salesData.map(item => Number(item.total_advance)),
          borderColor: '#10B981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          tension: 0.4,
          fill: true
        },
        {
          label: 'Balance Due',
          data: this.salesData.map(item => Number(item.total_balance)),
          borderColor: '#F59E0B',
          backgroundColor: 'rgba(245, 158, 11, 0.1)',
          tension: 0.4,
          fill: true
        }
      ]
    };
  }

  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  formatDisplayDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  clearFilters() {
    this.startDate = null;
    this.endDate = null;
    this.loadReport();
  }

  exportData() {
    // TODO: Implement export to Excel
    this.messageService.add({
      severity: 'info',
      summary: 'Export',
      detail: 'Export functionality coming soon'
    });
  }
}
