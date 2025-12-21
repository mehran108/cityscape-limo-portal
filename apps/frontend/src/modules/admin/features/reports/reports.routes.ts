import { Routes } from '@angular/router';
import { ReportsDashboardComponent } from './reports-dashboard/reports-dashboard.component';
import { SalesReportComponent } from './sales-report/sales-report.component';
import { CustomerDuesReportComponent } from './customer-dues-report/customer-dues-report.component';
import { ProfitLossReportComponent } from './profit-loss-report/profit-loss-report.component';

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
  }
];
