import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import Stripe from 'stripe';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Payment } from './payment';
import { MailerService } from '@nestjs-modules/mailer';
import { Booking } from '../booking/booking';

@Injectable()
export class PaymentService {
  private stripe: Stripe;

  constructor(
    private configService: ConfigService,
    @InjectRepository(Payment) private paymentRepository: Repository<Payment>,
    @InjectRepository(Booking) private BookingRepository: Repository<Booking>,
    private readonly mailerService: MailerService, // ✅ Inject MailerService
  ) {
    this.stripe = new Stripe(this.configService.get<string>('STRIPE_SECRET_KEY'));
  }

  // ✅ Create Stripe Checkout Session
  async createCheckoutSession(amount: number, customerEmail: string, bookingId: number) {
    try {
      const session = await this.stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        mode: 'payment',
        customer_email: customerEmail, // ✅ Store email in Stripe session
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: { name: 'Booking Payment' },
              unit_amount: amount * 100, // Convert to cents
            },
            quantity: 1,
          },
        ],
        success_url: `${this.configService.get<string>('FRONTEND_SUCCESS_URL')}/#/payment-success?session_id={CHECKOUT_SESSION_ID}&booking_id=${encodeURIComponent(bookingId)}`,
        cancel_url: `${this.configService.get<string>('FRONTEND_CANCEL_URL')}#/payment-failed?session_id={CHECKOUT_SESSION_ID}&booking_id=${encodeURIComponent(bookingId)}`,
      });

      return { sessionId: session.id };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  async verifyPayment(sessionId: string, bookingId: number) {
    try {
      const session = await this.stripe.checkout.sessions.retrieve(sessionId);
  
      if (session.payment_status === 'paid') {
        await this.processPayment(sessionId, session.amount_total / 100, session.currency, session.customer_email, bookingId);
        return { success: true, message: 'Payment verified and stored in DB' };
      } else {
        return { success: false, message: 'Payment not completed' };
      }
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  // ✅ Store Payment in Database & Send Email
  async processPayment(sessionId: string, amount: number, currency: string, email: string, bookingId: number) {
    const payment = this.paymentRepository.create({
      stripeSessionId: sessionId,
      amount,
      currency,
      status: 'Completed',
      customerEmail: email,
      bookingId
    });

    await this.paymentRepository.save(payment);
    let booking = await this.BookingRepository.findOne({where: {id: bookingId}});
    booking  = {
      ...booking,
      status: 'Confirmed'
    }
    await this.BookingRepository.save(booking);
    // ✅ Send Payment Confirmation Email
    await this.sendPaymentConfirmationEmail(email, amount, sessionId);
  }

  // ✅ Send Payment Confirmation Email
  async sendPaymentConfirmationEmail(customerEmail: string, amount: number, transactionId: string) {
    try {
      await this.mailerService.sendMail({
        to: customerEmail,
        from: process.env.SMTP_USER,
        subject: 'Booking Confirmation & Payment Receipt',
        html: `
          <h2>Booking Confirmation</h2>
          <p>Dear Customer,</p>
          <p>Your payment has been received successfully.</p>

          <h3>Payment Details:</h3>
          <ul>
            <li><b>Amount Paid:</b> $${amount}</li>
            <li><b>Payment Status:</b> Completed</li>
          </ul>

          <p>Thank you for choosing our service. If you have any questions, please contact support.</p>

          <p>Best Regards,<br>
          ${process.env.MERCHANT_NAME} Team<br>
          <a href="${process.env.MERCHANT_WEBSITE}">${process.env.MERCHANT_WEBSITE}</a>
          </p>
        `,
      });

      console.log(`✅ Email sent to ${customerEmail}`);
    } catch (error) {
      console.error(`❌ Error sending email:`, error);
    }
  }
}
