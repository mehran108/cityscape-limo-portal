/*
https://docs.nestjs.com/providers#services
*/
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking } from './booking';
import { MailerService } from '@nestjs-modules/mailer';
import { Customer } from '../customer/customer';
import { Payment } from '../payment/payment';

@Injectable()
export class BookingService {
  constructor(
    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    @InjectRepository(Payment)
    private readonly paymentrRepository: Repository<Payment>,
    private readonly mailerService: MailerService
  ) {}

  async create(booking: Booking): Promise<Booking> {
    try {
      // Get the customer ID from the booking data
      const customerId = booking.customer?.id;
      console.log('Creating booking with customer ID:', customerId);
      
      if (!customerId) {
        throw new Error('Customer ID is required');
      }

      // Get customer details directly from customer repository
      const customer = await this.customerRepository.findOne({
        where: { id: customerId }
      });

      console.log('Found customer for booking:', customer);

      if (!customer) {
        throw new Error(`Customer not found with ID: ${customerId}`);
      }

      // Save the booking with the correct customer
      const bookingToSave = {
        ...booking,
        customer: customer // Ensure we're using the correct customer object
      };

      console.log('Saving booking with data:', bookingToSave);
      const newBooking = await this.bookingRepository.save(bookingToSave);
      console.log('Booking saved successfully:', newBooking);
      
      // Send confirmation email
      if (customer.email) {
        try {
          const scheduledDate = new Date(newBooking.scheduledDate);
          const formattedDate = scheduledDate.toLocaleDateString();
          const formattedTime = scheduledDate.toLocaleTimeString();

          // Log the email being sent for debugging
          console.log(`Preparing to send email to customer:`, {
            customerId: customer.id,
            customerEmail: customer.email,
            customerName: customer.name
          });

          await this.mailerService.sendMail({
            to: customer.email,
            cc: process.env.SMTP_USER,
            from: process.env.SMTP_USER,
            subject: `Booking Confirmation - ${newBooking.tripType} Trip ✔`,
            html: `
              <h2>Booking Confirmation</h2>
              <p>Dear ${customer.name},</p>
              <p>Your ${newBooking.tripType.toLowerCase()} trip has been successfully booked.</p>

              <h3>Trip Details:</h3>
              <ul>
                <li><b>Pickup Location:</b> ${newBooking.pickupLocation}</li>
                <li><b>Destination:</b> ${newBooking.destination}</li>
                <li><b>Scheduled Date:</b> ${formattedDate}</li>
                <li><b>Scheduled Time:</b> ${formattedTime}</li>
                <li><b>Vehicle Type:</b> ${newBooking.vehicleType}</li>
                <li><b>Trip Type:</b> ${newBooking.tripType}</li>
              </ul>

              <div style="margin: 20px 0; padding: 15px; background-color: #f8f9fa; border-radius: 5px;">
                <h3 style="color: #2c3e50; margin-bottom: 10px;">Complete Your Payment</h3>
                <p>Please click the button below to complete your payment and confirm your booking:</p>
                <a href="${process.env.APP_HOST}/#/booking-form?id=${newBooking.id}&activeIndex=4" 
                   style="display: inline-block; padding: 10px 20px; background-color: #3B82F6; color: white; text-decoration: none; border-radius: 5px; margin-top: 10px;">
                   Pay Now
                </a>
                <p style="margin-top: 10px; font-size: 0.9em; color: #666;">
                  Note: Your booking will be confirmed once the payment is completed successfully.
                </p>
              </div>

              <p>Thank you for choosing us. If you have any questions, please contact our support team.</p>

              <p>Best Regards,<br>
              ${process.env.MERCHANT_NAME || 'Support Team'}<br>
              <a href="${process.env.MERCHANT_WEBSITE || '#'}">${process.env.MERCHANT_WEBSITE || 'Our Website'}</a>
              </p>
            `,
          });

          console.log(`✅ Email sent successfully to ${customer.email}`);
        } catch (error) {
          console.error(`❌ Error sending email:`, error);
          console.error('Error details:', error.message);
        }
      } else {
        console.warn(`⚠️ No customer email found for booking. Customer:`, customer);
      }
      
      return newBooking;
    } catch (error) {
      console.error('Error creating booking:', error);
      console.error('Error stack:', error.stack);
      throw error;
    }
  }

  async findAll(): Promise<Booking[]> {
    return this.bookingRepository.find({
      relations: ['customer'] // Include customer relation
    });
  }

  async findOne(id: number): Promise<Booking | any> {
    const booking = await this.bookingRepository.findOne({
      where: { id },
      relations: ['customer'], // Include customer relation
    });
    // Check if a completed payment exists for this booking
    const payment = await this.paymentrRepository.findOne({
      where: { bookingId: id, status: 'completed' },
    });
  
    // Attach isPaid flag to the booking
    return { ...booking, isPaid: !!payment };
  }

  async update(id: number, bookingData: Booking): Promise<Booking> {
    await this.bookingRepository.update(id, bookingData);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.bookingRepository.delete(id);
  }
}
