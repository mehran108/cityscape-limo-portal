import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminComponent } from './admin.component';
import { CustomerComponent } from './features/customer/customer.component';
import { CustomerFormComponent } from './features/customer/customer-form/customer-form.component';
import { Route, RouterModule } from '@angular/router';
import { UIModule } from '../../shared/ui.module';
import { AppMasterGuard } from '../../guards/app-master.guard';
import { SidebarComponent } from './features/sidebar/sidebar.component';
import { TopHeaderComponent } from '../../shared/components/top-header/top-header.component';
const routes: Route[] = [
  {
    path: '',
    component: AdminComponent,
    canActivate: [AppMasterGuard],
    children: [
      // Dashboard
      {
        path: 'dashboard',
        loadComponent: () => import('./features/tailor-customer/tailor-customer.component').then(m => m.TailorCustomerComponent)
      },
      
      // Customer Management
      {
        path: 'customers',
        loadComponent: () => import('./features/tailor-customer/tailor-customer.component').then(m => m.TailorCustomerComponent)
      },
      {
        path: 'customers/form',
        loadComponent: () => import('./features/tailor-customer/tailor-customer-form/tailor-customer-form.component').then(m => m.TailorCustomerFormComponent)
      },
      {
        path: 'customers/history',
        loadComponent: () => import('./features/tailor-customer/customer-history/customer-history.component').then(m => m.CustomerHistoryComponent)
      },
      
      // Worker Management
      {
        path: 'workers',
        loadComponent: () => import('./features/worker/worker.component').then(m => m.WorkerComponent)
      },
      {
        path: 'workers/form',
        loadComponent: () => import('./features/worker/worker-form/worker-form.component').then(m => m.WorkerFormComponent)
      },
      {
        path: 'workers/rates',
        loadComponent: () => import('./features/worker/worker-rates/worker-rates.component').then(m => m.WorkerRatesComponent)
      },
      
      // Order Management
      {
        path: 'orders',
        loadComponent: () => import('./features/tailor-order/tailor-order.component').then(m => m.TailorOrderComponent)
      },
      {
        path: 'orders/form',
        loadComponent: () => import('./features/tailor-order/tailor-order-form/tailor-order-form.component').then(m => m.TailorOrderFormComponent)
      },
      {
        path: 'orders/details',
        loadComponent: () => import('./features/tailor-order/order-details/order-details.component').then(m => m.OrderDetailsComponent)
      },
      {
        path: 'orders/status',
        loadComponent: () => import('./features/tailor-order/order-status-update/order-status-update.component').then(m => m.OrderStatusUpdateComponent)
      },
      
      // Task Management
      {
        path: 'tasks',
        loadComponent: () => import('./features/task-assignment/task-board/task-board.component').then(m => m.TaskBoardComponent)
      },
      {
        path: 'tasks/assign',
        loadComponent: () => import('./features/task-assignment/task-assignment.component').then(m => m.TaskAssignmentComponent)
      },
      
      // Payment Management
      {
        path: 'payments',
        loadComponent: () => import('./features/payment/customer-payment/customer-payment.component').then(m => m.CustomerPaymentComponent)
      },
      {
        path: 'payments/worker',
        loadComponent: () => import('./features/payment/worker-payment/worker-payment.component').then(m => m.WorkerPaymentComponent)
      },
      
      // Expenses
      {
        path: 'expenses',
        loadComponent: () => import('./features/payment/expense/expense.component').then(m => m.ExpenseComponent)
      },
      
      // Reports
      {
        path: 'reports',
        loadChildren: () => import('./features/reports/reports.routes').then(m => m.REPORTS_ROUTES)
      },
      {
        path: 'customer-form',
        component: CustomerFormComponent,
      },
      
      // Default redirect
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      }
    ],
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    UIModule,
    SidebarComponent,
    TopHeaderComponent
  ],
  declarations: [
    AdminComponent,
    CustomerComponent,
    CustomerFormComponent
    
  ],
})
export class AdminModule {}
