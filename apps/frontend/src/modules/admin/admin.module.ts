import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminComponent } from './admin.component';
import { CustomerComponent } from './features/customer/customer.component';
import { CustomerFormComponent } from './features/customer/customer-form/customer-form.component';
import { BookingComponent } from './features/booking/booking.component';
import { BookingFormComponent } from './features/booking/booking-form/booking-form.component';
import { Route, RouterModule } from '@angular/router';
import { UIModule } from '../../shared/ui.module';
import { MapLocationComponent } from "../../shared/components/map-location/map-location.component";
import { FormsModule } from '@angular/forms';
import { StepsModule } from 'primeng/steps';
import { CalendarModule } from 'primeng/calendar';
import { DropdownModule } from 'primeng/dropdown';
import { MultiSelectModule } from 'primeng/multiselect';
import { CheckboxModule } from 'primeng/checkbox';
import { InputTextarea } from 'primeng/inputtextarea';
import { ButtonModule } from 'primeng/button';
import { PaymentSuccessComponent } from '../../shared/components/payment-success/payment-success.component';
import { PaymentFailedComponent } from '../../shared/components/payment-failed/payment-failed.component';
import { ProgressBarModule } from 'primeng/progressbar';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { InputTextModule } from 'primeng/inputtext';
import { RadioButtonModule } from 'primeng/radiobutton';
import { InputNumberModule } from 'primeng/inputnumber';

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
      {
        path: 'booking-form',
        component: BookingFormComponent,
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
    FormsModule,
    StepsModule,
    CalendarModule,
    DropdownModule,
    MultiSelectModule,
    CheckboxModule,
    InputTextarea,
    ButtonModule,
    PaymentSuccessComponent,
    PaymentFailedComponent,
    ProgressBarModule,
    ProgressSpinnerModule,
    ConfirmDialogModule,
    ToastModule,
    InputTextModule,
    RadioButtonModule,
    InputNumberModule
  ],
  declarations: [
    AdminComponent,
    CustomerComponent,
    CustomerFormComponent,
    BookingComponent,
    BookingFormComponent,
  ],
})
export class AdminModule {}
