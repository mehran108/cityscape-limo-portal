import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { MessageService } from 'primeng/api';
import { ReportsApiService } from '../../../../../services/reports-api.service';

@Component({
  selector: 'app-customer-dues-report',
  standalone: true,
  imports: [CommonModule, CardModule, TableModule, ButtonModule, TagModule, ToastModule, InputTextModule, IconFieldModule, InputIconModule],
  providers: [MessageService],
  templateUrl: './customer-dues-report.component.html',
  styleUrl: './customer-dues-report.component.css'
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

  getHighPriorityCount(): number {
    return (this.duesData || []).filter(c => Number(c.balance_due) > 10000).length;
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
