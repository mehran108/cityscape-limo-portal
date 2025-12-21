import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { SkeletonModule } from 'primeng/skeleton';
import { ReportsApiService } from '../../../../../services/reports-api.service';

interface ReportCard {
  title: string;
  icon: string;
  description: string;
  route: string;
  color: string;
  metric?: string;
  value?: any;
}

@Component({
  selector: 'app-reports-dashboard',
  standalone: true,
  imports: [CommonModule, CardModule, ButtonModule, SkeletonModule],
  templateUrl: './reports-dashboard.component.html',
  styleUrl: './reports-dashboard.component.css'
})
export class ReportsDashboardComponent implements OnInit {
  loading = true;
  dashboardSummary: any = null;

  reportCards: ReportCard[] = [
    {
      title: 'Sales Report',
      icon: 'pi-chart-line',
      description: 'Daily and monthly sales performance with trends',
      route: '/admin/reports/sales',
      color: '#667eea'
    },
    {
      title: 'Customer Dues',
      icon: 'pi-users',
      description: 'Customers with pending payment balances',
      route: '/admin/reports/customer-dues',
      color: '#f093fb'
    },
    {
      title: 'Worker Earnings',
      icon: 'pi-wallet',
      description: 'Worker earnings from completed tasks',
      route: '/admin/reports/worker-earnings',
      color: '#4facfe'
    },
    {
      title: 'Worker Payment Dues',
      icon: 'pi-money-bill',
      description: 'Outstanding payments to workers',
      route: '/admin/reports/worker-dues',
      color: '#fa709a'
    },
    {
      title: 'Pending Work',
      icon: 'pi-clock',
      description: 'Tasks in progress and assigned work',
      route: '/admin/reports/pending-work',
      color: '#43e97b'
    },
    {
      title: 'Order Status',
      icon: 'pi-list',
      description: 'Order count by status',
      route: '/admin/reports/order-status',
      color: '#f5576c'
    },
    {
      title: 'Profit & Loss',
      icon: 'pi-chart-bar',
      description: 'Financial performance and net profit',
      route: '/admin/reports/profit-loss',
      color: '#764ba2'
    },
    {
      title: 'Delivery Schedule',
      icon: 'pi-calendar',
      description: 'Upcoming and overdue deliveries',
      route: '/admin/reports/delivery-schedule',
      color: '#38f9d7'
    },
    {
      title: 'Order Financials',
      icon: 'pi-dollar',
      description: 'Per-order profitability analysis',
      route: '/admin/reports/order-financial',
      color: '#fee140'
    },
    {
      title: 'Top Customers',
      icon: 'pi-star',
      description: 'Best customers by spending',
      route: '/admin/reports/top-customers',
      color: '#a8edea'
    }
  ];

  constructor(
    private router: Router,
    private reportsApi: ReportsApiService
  ) {}

  ngOnInit() {
    this.loadDashboardSummary();
  }

  loadDashboardSummary() {
    this.reportsApi.getDashboardSummary().subscribe({
      next: (data: any) => {
        this.dashboardSummary = data;
        this.loading = false;
      },
      error: (error: any) => {
        console.error('Error loading dashboard:', error);
        this.loading = false;
      }
    });
  }

  navigateToReport(route: string) {
    this.router.navigate([route]);
  }
}
