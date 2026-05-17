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
    // Set default date range (current to current + 7 days)
    this.startDate = new Date();
    this.endDate = new Date();
    this.endDate.setDate(this.endDate.getDate() + 7);
    this.loadReport();
  }

  initializeChart() {
    this.chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false
      },
      plugins: {
        legend: {
          position: 'top',
          labels: {
            usePointStyle: true,
            padding: 15,
            font: {
              size: 12,
              weight: '500'
            }
          }
        },
        tooltip: {
          mode: 'index',
          intersect: false,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          padding: 12,
          titleFont: {
            size: 14,
            weight: 'bold'
          },
          bodyFont: {
            size: 13
          },
          callbacks: {
            label: function(context: any) {
              let label = context.dataset.label || '';
              if (label) {
                label += ': ';
              }
              if (context.parsed.y !== null) {
                label += '₨' + context.parsed.y.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
              }
              return label;
            }
          }
        }
      },
      scales: {
        x: {
          display: true,
          grid: {
            display: false
          },
          title: {
            display: true,
            text: 'Date',
            font: {
              size: 12,
              weight: 'bold'
            }
          },
          ticks: {
            font: {
              size: 11
            }
          }
        },
        y: {
          display: true,
          grid: {
            color: 'rgba(0, 0, 0, 0.05)'
          },
          title: {
            display: true,
            text: 'Amount (₨)',
            font: {
              size: 12,
              weight: 'bold'
            }
          },
          beginAtZero: true,
          ticks: {
            font: {
              size: 11
            },
            callback: function(value: any) {
              return '₨' + value.toLocaleString();
            }
          }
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
    try {
      this.totalOrders = (this.salesData || []).reduce((sum, item) => {
        const val = Number(item?.total_orders);
        return sum + (isNaN(val) ? 0 : val);
      }, 0);
      
      this.totalSales = (this.salesData || []).reduce((sum, item) => {
        const val = Number(item?.total_sales);
        return sum + (isNaN(val) ? 0 : val);
      }, 0);
      
      this.totalAdvance = (this.salesData || []).reduce((sum, item) => {
        const val = Number(item?.total_advance);
        return sum + (isNaN(val) ? 0 : val);
      }, 0);
      
      this.totalBalance = (this.salesData || []).reduce((sum, item) => {
        const val = Number(item?.total_balance);
        return sum + (isNaN(val) ? 0 : val);
      }, 0);
    } catch (error) {
      console.error('Error calculating totals:', error);
      this.totalOrders = 0;
      this.totalSales = 0;
      this.totalAdvance = 0;
      this.totalBalance = 0;
    }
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
          backgroundColor: 'rgba(79, 70, 229, 0.05)',
          borderWidth: 3,
          tension: 0.4,
          fill: true,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: '#4F46E5',
          pointBorderColor: '#fff',
          pointBorderWidth: 2
        },
        {
          label: 'Advance Paid',
          data: this.salesData.map(item => Number(item.total_advance)),
          borderColor: '#10B981',
          backgroundColor: 'rgba(16, 185, 129, 0.05)',
          borderWidth: 3,
          tension: 0.4,
          fill: true,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: '#10B981',
          pointBorderColor: '#fff',
          pointBorderWidth: 2
        },
        {
          label: 'Balance Due',
          data: this.salesData.map(item => Number(item.total_balance)),
          borderColor: '#F59E0B',
          backgroundColor: 'rgba(245, 158, 11, 0.05)',
          borderWidth: 3,
          tension: 0.4,
          fill: true,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: '#F59E0B',
          pointBorderColor: '#fff',
          pointBorderWidth: 2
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

  formatWeekRange(startDateStr: string, endDateStr: string): string {
    const startDate = new Date(startDateStr);
    const endDate = new Date(endDateStr);
    const startFormatted = startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const endFormatted = endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    return `${startFormatted} - ${endFormatted}`;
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
