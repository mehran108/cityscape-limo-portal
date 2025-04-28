import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import Stripe from 'stripe';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Payment } from './payment';
import { MailerService } from '@nestjs-modules/mailer';
import { Booking } from '../booking/booking';
import { PdfService } from '../../services/pdf.service';
import moment from 'moment-timezone';

@Injectable()
export class PaymentService {
  private stripe: Stripe;

  constructor(
    private configService: ConfigService,
    @InjectRepository(Payment) private paymentRepository: Repository<Payment>,
    @InjectRepository(Booking) private BookingRepository: Repository<Booking>,
    private readonly mailerService: MailerService,
    private readonly pdfService: PdfService,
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
        success_url: `${this.configService.get<string>('FRONTEND_SUCCESS_URL')}/payment-success?session_id={CHECKOUT_SESSION_ID}&booking_id=${encodeURIComponent(bookingId)}`,
        cancel_url: `${this.configService.get<string>('FRONTEND_CANCEL_URL')}/payment-failed?session_id={CHECKOUT_SESSION_ID}&booking_id=${encodeURIComponent(bookingId)}`,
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
    let booking = await this.BookingRepository.findOne({
      where: { id: bookingId },
      relations: ['customer']
    });
    
    if (!booking) {
      throw new Error('Booking not found');
    }

    booking = {
      ...booking,
      status: 'Confirmed'
    }
    await this.BookingRepository.save(booking);
    
    // Generate PDF and send invoice email
    await this.sendPaymentConfirmationEmail(email, amount, sessionId, bookingId);
  }

  // ✅ Send Payment Confirmation Email
  async sendPaymentConfirmationEmail(customerEmail: string, amount: number, transactionId: string, bookingId: number) {
    try {
      const booking = await this.BookingRepository.findOne({
        where: { id: bookingId },
        relations: ['customer']
      });
      console.log('Booking details:', booking);
      if (!booking || !booking.customer) {
        throw new Error('Booking or customer not found');
      }

      // Generate the PDF buffer
      const pdfBuffer = await this.pdfService.generateInvoicePdf({
        invoiceNumber: `INV-${booking.id}`,
        customerName: booking.customer.name,
        customerEmail: booking.customer.email,
        customerPhone: booking.customer.phone,
        paymentDate: new Date(),
        scheduledDateTime: moment(booking.scheduledDate).tz('America/New_York').format('YYYY-MM-DD hh:mm A'),
        pickupLocation: booking.pickupLocation,
        destination: booking.destination,
        vehicleType: booking.vehicleType,
        noOfPassengers: Number(booking.passengerCount),
        noOfLuggages: Number(booking.luggageCount),
        luggageInfo: booking.luggageDetails,
        baseFare: Number(booking.basePrice),
        tolls: Number(booking.tolls),
        gratuity: Number(booking.gratuity),
        discount: Number(booking.discount),
        extrasDetails: booking.extrasDetails,
        extras: Number(booking.extras),
        administrativeCharges: Number(booking.administrativeCharges),
        totalAmount: Number(booking.totalPrice),
      });

      await this.mailerService.sendMail({
        to: customerEmail,
        from: process.env.SMTP_USER,
        cc: 'info@cityscapelimo.com',
        subject: 'Payment Confirmation & Invoice',
        template: 'invoice',
        attachments: [
          {
            filename: 'cityscape-logo.png',
            path: 'assets/images/cityscape-logo.png',
            cid: 'company-logo'
          },
          {
            filename: `invoice-${booking.id}.pdf`,
            content: pdfBuffer,
            contentType: 'application/pdf'
          }
        ],
        context: {
          invoiceNumber: `INV-${booking.id}`,
          customerName: booking.customer.name,
          customerEmail: booking.customer.email,
          customerPhone: booking.customer.phone,
          scheduledDateTime: moment(booking.scheduledDate).tz('America/New_York').format('YYYY-MM-DD hh:mm A'),
          pickupLocation: booking.pickupLocation,
          destination: booking.destination,
          vehicleType: booking.vehicleType,
          noOfPassengers: booking.passengerCount,
          noOfLuggages: booking.luggageCount,
          luggageInfo: booking.luggageDetails,
          totalAmount: amount,
          currentYear: new Date().getFullYear()
        }
      });

      console.log(`✅ Invoice email sent to ${customerEmail}`);
    } catch (error) {
      console.error(`❌ Error sending invoice email:`, error);
    }
  }
}
