import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminComponent } from './admin.component';
import { CustomerComponent } from './features/customer/customer.component';
import { CustomerFormComponent } from './features/customer/customer-form/customer-form.component';
import { BookingComponent } from './features/booking/booking.component';
import { BookingFormComponent } from './features/booking/booking-form/booking-form.component';
import { AdminSettingsComponent } from './features/admin-settings/admin-settings.component';
import { UserFormComponent } from './features/admin-settings/user-form/user-form.component';
import { Route, RouterModule } from '@angular/router';
import { UIModule } from '../../shared/ui.module';
import { MapLocationComponent } from "../../shared/components/map-location/map-location.component";
import { PaymentSuccessComponent } from '../../shared/components/payment-success/payment-success.component';
import { PaymentFailedComponent } from '../../shared/components/payment-failed/payment-failed.component';
import { BookingSummaryComponent } from '../../shared/components/booking-summary/booking-summary.component';
import { AppMasterGuard } from '../../guards/app-master.guard';
import { SidebarComponent } from './features/sidebar/sidebar.component';

const routes: Route[] = [
  {
    path: '',
    component: AdminComponent,
    canActivate: [AppMasterGuard],
    children: [
      {
        path: 'customers',
        component: CustomerComponent,
      },
      {
        path: 'customer-form',
        component: CustomerFormComponent,
      },
      {
        path: 'bookings',
        component: BookingComponent,
      },
      {
        path: 'booking-form',
        component: BookingFormComponent,
      },
      {
        path: 'admin-settings',
        component: AdminSettingsComponent,
      },
      {
        path: 'admin-settings/user-form',
        component: UserFormComponent,
      },
      {
        path: 'admin-settings/user-form/:id',
        component: UserFormComponent,
      },
      {
        path: '',
        redirectTo: 'customers',
        pathMatch: 'full'
      }
    ],
  },
  {
    path: 'payment-success',
    component: PaymentSuccessComponent,
  },
  {
    path: 'payment-failed',
    component: PaymentFailedComponent,
  },
];

@NgModule({
  imports: [
    CommonModule, 
    RouterModule.forChild(routes), 
    UIModule, 
    MapLocationComponent,
    BookingSummaryComponent,
    SidebarComponent,
    AdminSettingsComponent
  ],
  declarations: [
    AdminComponent,
    CustomerComponent,
    CustomerFormComponent,
    BookingComponent,
    BookingFormComponent,
    UserFormComponent
  ],
  exports: [
    // ... exports ...
  ]
})
export class AdminModule {}
