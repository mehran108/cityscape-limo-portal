import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { SkeletonModule } from 'primeng/skeleton';
import { ChartModule } from 'primeng/chart';
import { ReportsApiService } from '../../../../../services/reports-api.service';
import { TailorApiService } from '../../../../../services/tailor-api.service';

interface PipelineStage {
  status: string;
  label: string;
  count: number;
  color: string;
}

interface ReportCard {
  title: string;
  icon: string;
  description: string;
  route: string;
  color: string;
}

@Component({
  selector: 'app-reports-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, CardModule, ButtonModule, SkeletonModule, ChartModule],
  templateUrl: './reports-dashboard.component.html',
  styleUrl: './reports-dashboard.component.css'
})
export class ReportsDashboardComponent implements OnInit {
  loading = true;
  dashboardSummary: any = null;

  orderPipeline: PipelineStage[] = [];
  todaysDeliveries: any[] = [];
  revenueChartData: any = null;
  revenueChartOptions: any = null;
  pipelineMax = 1;

  reportCards: ReportCard[] = [
    {
      title: 'Sales Report',
      icon: 'pi-chart-line',
      description: 'Daily and monthly sales performance with trends',
      route: '/admin/reports/sales',
      color: '#6366f1'
    },
    {
      title: 'Customer Dues',
      icon: 'pi-users',
      description: 'Customers with pending payment balances',
      route: '/admin/reports/customer-dues',
      color: '#ef4444'
    },
    {
      title: 'Worker Earnings',
      icon: 'pi-wallet',
      description: 'Worker earnings from completed tasks',
      route: '/admin/reports/worker-earnings',
      color: '#10b981'
    },
    {
      title: 'Worker Payment Dues',
      icon: 'pi-money-bill',
      description: 'Outstanding payments to workers',
      route: '/admin/reports/worker-dues',
      color: '#f59e0b'
    },
    {
      title: 'Pending Work',
      icon: 'pi-clock',
      description: 'Tasks in progress and assigned work',
      route: '/admin/reports/pending-work',
      color: '#3b82f6'
    },
    {
      title: 'Profit & Loss',
      icon: 'pi-chart-bar',
      description: 'Financial performance and net profit',
      route: '/admin/reports/profit-loss',
      color: '#8b5cf6'
    },
  ];

  constructor(
    private router: Router,
    private reportsApi: ReportsApiService,
    private tailorApi: TailorApiService
  ) {}

  ngOnInit() {
    this.loadDashboard();
  }

  loadDashboard() {
    this.reportsApi.getDashboardSummary().subscribe({
      next: (data: any) => {
        this.dashboardSummary = data;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Dashboard summary API error:', err);
        this.loading = false;
      }
    });

    this.tailorApi.getTailorOrders().subscribe({
      next: (orders: any[]) => {
        this.buildPipeline(orders);
        this.buildTodaysDeliveries(orders);
        this.buildRevenueChart(orders);
      },
      error: () => {}
    });
  }

  private buildPipeline(orders: any[]) {
    const stages = [
      { status: 'BOOKED',    label: 'Booked',    color: '#3b82f6' },
      { status: 'CUTTING',   label: 'Cutting',   color: '#8b5cf6' },
      { status: 'STITCHING', label: 'Stitching', color: '#f59e0b' },
      { status: 'FINISHING', label: 'Finishing', color: '#6366f1' },
      { status: 'READY',     label: 'Ready',     color: '#10b981' },
      { status: 'DELIVERED', label: 'Delivered', color: '#64748b' },
    ];
    this.orderPipeline = stages.map(s => ({
      ...s,
      count: orders.filter(o => o.status === s.status).length
    }));
    this.pipelineMax = Math.max(...this.orderPipeline.map(s => s.count), 1);
  }

  private buildTodaysDeliveries(orders: any[]) {
    const todayStr = new Date().toDateString();
    this.todaysDeliveries = orders.filter(o => {
      const deliveryStr = new Date(o.delivery_date).toDateString();
      return deliveryStr === todayStr && o.status !== 'DELIVERED';
    }).slice(0, 6);
  }

  private buildRevenueChart(orders: any[]) {
    const days = this.getLast7Days();
    const data = days.map(d =>
      orders
        .filter(o => new Date(o.order_date ?? o.created_at).toDateString() === d.date.toDateString())
        .reduce((sum, o) => sum + (o.advance_paid || 0), 0)
    );

    this.revenueChartData = {
      labels: days.map(d => d.label),
      datasets: [{
        label: 'Revenue (₨)',
        data,
        backgroundColor: 'rgba(99,102,241,0.10)',
        borderColor: '#6366f1',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#6366f1',
        pointRadius: 4,
      }]
    };

    this.revenueChartOptions = {
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, border: { display: false } },
        y: {
          grid: { color: 'rgba(0,0,0,0.05)' },
          border: { display: false },
          beginAtZero: true,
          ticks: { callback: (v: any) => '₨' + Number(v).toLocaleString() }
        }
      },
      responsive: true,
      maintainAspectRatio: false,
    };
  }

  private getLast7Days() {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push({ label: d.toLocaleDateString('en', { weekday: 'short' }), date: d });
    }
    return days;
  }

  getPipelinePct(count: number): number {
    return Math.round((count / this.pipelineMax) * 100);
  }

  navigateToReport(route: string) {
    this.router.navigate([route]);
  }
}
