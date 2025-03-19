import { Component } from '@angular/core';
import { PaymentService } from '../../../services/payment.service';
import { UIModule } from '../../ui.module';
@Component({
  imports: [UIModule],
  selector: 'app-payment',
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.css'],
})
export class PaymentComponent {
  amount = 50; // Payment amount (USD)

  constructor(private paymentService: PaymentService) {}

  pay() {
    this.paymentService.createCheckoutSession({amount: this.amount, customerEmail: 'mehrankhan108@hotmail.com'});
  }
}
