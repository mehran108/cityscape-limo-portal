import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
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
    SelectModule,
    ToastModule,
    InputTextModule,
    IconFieldModule,
    InputIconModule
  ],
  providers: [MessageService],
  templateUrl: './worker-earnings-report.component.html',
  styleUrl: './worker-earnings-report.component.css'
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
        const val = Number(item?.tasks_completed);
        return sum + (isNaN(val) ? 0 : val);
      }, 0);

      this.totalEarnings = (this.earningsData || []).reduce((sum, item) => {
        const val = Number(item?.total_earnings);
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
