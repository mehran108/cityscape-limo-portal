import { Route } from '@angular/router';
import { PaymentComponent } from '../shared/components/payment/payment.component';
import { PaymentSuccessComponent } from '../shared/components/payment-success/payment-success.component';
import { PaymentFailedComponent } from '../shared/components/payment-failed/payment-failed.component';

export const appRoutes: Route[] = [
    { path: '', component: PaymentComponent },
    { path: 'payment-success', component: PaymentSuccessComponent },
    { path: 'payment-failed', component: PaymentFailedComponent },
];
