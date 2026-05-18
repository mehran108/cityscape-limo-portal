import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ReportsApiService } from '../../../../../services/reports-api.service';

@Component({
  selector: 'app-worker-payment-dues-report',
  standalone: true,
  imports: [CommonModule, CardModule, TableModule, ButtonModule, TagModule, InputTextModule, ToastModule, IconFieldModule, InputIconModule],
  providers: [MessageService],
  templateUrl: './worker-payment-dues-report.component.html',
  styleUrl: './worker-payment-dues-report.component.css'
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
