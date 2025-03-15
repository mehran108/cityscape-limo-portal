import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import Stripe from 'stripe';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Payment } from './payment';

@Injectable()
export class PaymentService {
  private stripe: Stripe;

  constructor(
    private configService: ConfigService,
    @InjectRepository(Payment) private paymentRepository: Repository<Payment>,
  ) {
    this.stripe = new Stripe(this.configService.get<string>('STRIPE_SECRET_KEY'));
  }

  // ✅ Create Stripe Checkout Session
  async createCheckoutSession(amount: number) {
    try {
      const session = await this.stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        mode: 'payment',
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: { name: 'Your Service Name' },
              unit_amount: amount * 100, // Convert to cents
            },
            quantity: 1,
          },
        ],
        success_url: this.configService.get<string>('FRONTEND_SUCCESS_URL'),
        cancel_url: this.configService.get<string>('FRONTEND_CANCEL_URL'),
      });

      return { sessionId: session.id };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // ✅ Store Payment in Database
  async storePayment(sessionId: string, amount: number, currency: string, status: string, email: string) {
    const payment = this.paymentRepository.create({ stripeSessionId: sessionId, amount, currency, status, customerEmail: email });
    return await this.paymentRepository.save(payment);
  }
}
