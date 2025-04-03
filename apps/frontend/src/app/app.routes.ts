import { Route } from '@angular/router';
import { LoginComponent } from '../modules/auth/login/login.component';
import { BookingSummaryComponent } from '../shared/components/booking-summary/booking-summary.component';

export const appRoutes: Route[] = [
  { path: 'login', component: LoginComponent },
  {
    path: 'booking-summary',
    component: BookingSummaryComponent,
  },
  // {
  //   path: 'booking-summary/:id',
  //   component: BookingSummaryComponent,
  // },
  {
    path: '',
    loadChildren: () =>
      import('../modules/admin/admin.module').then((m) => m.AdminModule),
  },
];
