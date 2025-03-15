import { Controller, Post, Body } from '@nestjs/common';
import { PaymentService } from './payment.service';

@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  // ✅ Create a checkout session
  @Post('/create-checkout-session')
  async createCheckoutSession(@Body('amount') amount: number) {
    return this.paymentService.createCheckoutSession(amount);
  }
}
