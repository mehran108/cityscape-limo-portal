import { Routes } from '@angular/router';
import { ReportsDashboardComponent } from './reports-dashboard/reports-dashboard.component';
import { SalesReportComponent } from './sales-report/sales-report.component';
import { CustomerDuesReportComponent } from './customer-dues-report/customer-dues-report.component';
import { ProfitLossReportComponent } from './profit-loss-report/profit-loss-report.component';
import { WorkerEarningsReportComponent } from './worker-earnings-report/worker-earnings-report.component';
import { WorkerPaymentDuesReportComponent } from './worker-payment-dues-report/worker-payment-dues-report.component';
import { PendingWorkReportComponent } from './pending-work-report/pending-work-report.component';

export const REPORTS_ROUTES: Routes = [
  {
    path: '',
    component: ReportsDashboardComponent
  },
  {
    path: 'sales',
    component: SalesReportComponent
  },
  {
    path: 'customer-dues',
    component: CustomerDuesReportComponent
  },
  {
    path: 'profit-loss',
    component: ProfitLossReportComponent
  },
  {
    path: 'worker-earnings',
    component: WorkerEarningsReportComponent
  },
  {
    path: 'worker-dues',
    component: WorkerPaymentDuesReportComponent
  },
  {
    path: 'pending-work',
    component: PendingWorkReportComponent
  }
];
