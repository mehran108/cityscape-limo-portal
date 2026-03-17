import { Controller, Post, Get, Query, Body } from '@nestjs/common';
import { PaymentService } from './payment.service';
interface PaymentModel {
    amount: number;
    customerEmail: string;
    bookingId: string
}
@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  // ✅ Create a checkout session
  @Post('/create-checkout-session')
  async createCheckoutSession(@Body() _PaymentModel: PaymentModel) {
    console.log(_PaymentModel)
    return this.paymentService.createCheckoutSession(_PaymentModel.amount, _PaymentModel.customerEmail, _PaymentModel.bookingId);
  }
    // ✅ Confirm Payment After Redirect
    @Get('/verify-payment')
    async verifyPayment(@Query('session_id') sessionId: string, @Query('booking_id') bookingId: string) {
      return this.paymentService.verifyPayment(sessionId, bookingId);
    }
}


