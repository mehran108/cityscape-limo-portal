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
            template: 'booking-confirmation',
            attachments: [
              {
                filename: 'cityscape-logo.png',
                path: './apps/frontend/src/assets/images/cityscape-logo.png',
                cid: 'company-logo'
              }
              // {
              //   filename: 'facebook-icon.png',
              //   path: './apps/frontend/src/assets/images/facebook-icon.png',
              //   cid: 'facebook-icon'
              // },
              // {
              //   filename: 'whatsapp-icon.png',
              //   path: './apps/frontend/src/assets/images/whatsapp-icon.png',
              //   cid: 'whatsapp-icon'
              // },
              // {
              //   filename: 'instagram-icon.png',
              //   path: './apps/frontend/src/assets/images/instagram-icon.png',
              //   cid: 'instagram-icon'
              // }
            ],
            context: {
              customerName: customer.name,
              amount: newBooking.totalPrice,
              scheduledDateTime: newBooking.scheduledDate,
              paymentLink: `${process.env.APP_HOST}/#/booking-summary?id=${newBooking.id}&payment=true`,
              pickupLocation: newBooking.pickupLocation,
              destination: newBooking.destination,
              vehicleType: newBooking.vehicleType,
              noOfPassengers: newBooking.passengerCount,
              noOfHours: newBooking.noOfHours, 
              noOfLuggages: newBooking.luggageCount,
              luggageInfo: newBooking.luggageDetails,
              currentYear: new Date().getFullYear()
            }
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
    try {
      // Get the customer ID from the booking data
      const customerId = bookingData.customer?.id;
      console.log('Updating booking with customer ID:', customerId);
      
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

      // Update the booking
      const bookingToUpdate = {
        ...bookingData,
        customer: customer // Ensure we're using the correct customer object
      };
      await this.bookingRepository.update(id, bookingToUpdate);
      const updatedBooking = await this.findOne(id);

      // Send confirmation email
      if (customer.email) {
        try {
          const scheduledDate = new Date(updatedBooking.scheduledDate);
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
            subject: `Booking Update Confirmation - ${updatedBooking.tripType} Trip ✔`,
            template: 'booking-confirmation',
            attachments: [
              {
                filename: 'cityscape-logo.png',
                path: './apps/frontend/src/assets/images/cityscape-logo.png',
                cid: 'company-logo'
              }
              // {
              //   filename: 'facebook-icon.png',
              //   path: './apps/frontend/src/assets/images/facebook-icon.png',
              //   cid: 'facebook-icon'
              // },
              // {
              //   filename: 'whatsapp-icon.png',
              //   path: './apps/frontend/src/assets/images/whatsapp-icon.png',
              //   cid: 'whatsapp-icon'
              // },
              // {
              //   filename: 'instagram-icon.png',
              //   path: './apps/frontend/src/assets/images/instagram-icon.png',
              //   cid: 'instagram-icon'
              // }
            ],
            context: {
              customerName: customer.name,
              amount: updatedBooking.totalPrice,
              scheduledDateTime: updatedBooking.scheduledDate,
              paymentLink: `${process.env.APP_HOST}/#/booking-summary?id=${updatedBooking.id}&payment=true`,
              pickupLocation: updatedBooking.pickupLocation,
              destination: updatedBooking.destination,
              vehicleType: updatedBooking.vehicleType,
              noOfHours: updatedBooking.noOfHours,
              noOfPassengers: updatedBooking.passengerCount, 
              noOfLuggages: updatedBooking.luggageCount,
              luggageInfo: updatedBooking.luggageDetails,
              currentYear: new Date().getFullYear()
            }
          });

          console.log(`✅ Email sent successfully to ${customer.email}`);
        } catch (error) {
          console.error(`❌ Error sending email:`, error);
          console.error('Error details:', error.message);
        }
      } else {
        console.warn(`⚠️ No customer email found for booking. Customer:`, customer);
      }

      return updatedBooking;
    } catch (error) {
      console.error('Error updating booking:', error);
      console.error('Error stack:', error.stack);
      throw error;
    }
  }

  async remove(id: number): Promise<void> {
    await this.bookingRepository.delete(id);
  }
}
