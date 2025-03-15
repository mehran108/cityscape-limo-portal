import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminComponent } from './admin.component';
import { CustomerComponent } from './features/customer/customer.component';
import { CustomerFormComponent } from './features/customer/customer-form/customer-form.component';
import { BookingComponent } from './features/booking/booking.component';
import { Route, RouterModule } from '@angular/router';
import { UIModule } from '../../shared/ui.module';
import { MapLocationComponent } from "../../shared/components/map-location/map-location.component";
const routes: Route[] = [
  {
    path: '',
    component: AdminComponent,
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
    ],
  },
  {
    path: '',
    redirectTo: 'customers',
    pathMatch: 'full',
  },
];
@NgModule({
  imports: [CommonModule, RouterModule.forChild(routes), UIModule, MapLocationComponent],
  declarations: [
    AdminComponent,
    CustomerComponent,
    CustomerFormComponent,
    BookingComponent,
  ],
})
export class AdminModule {}
