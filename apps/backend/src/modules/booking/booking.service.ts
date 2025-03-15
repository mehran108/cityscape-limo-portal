/*
https://docs.nestjs.com/providers#services
*/
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking } from './booking';
import { MailerService } from '@nestjs-modules/mailer';


@Injectable()
export class BookingService {
  constructor(
    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,
    private readonly mailerService: MailerService
  ) {}

  async create(booking: Booking): Promise<Booking> {
    const newBooking = await this.bookingRepository.save(booking);
    
    // ✅ Check if customer email exists before sending
    if (newBooking.customer?.email) {
      try {
        const scheduledDate = new Date(newBooking.scheduledDate);
        const formattedDate = scheduledDate.toDateString();
        const formattedTime = scheduledDate.toLocaleTimeString();

        await this.mailerService.sendMail({
          to: newBooking.customer.email,
          cc: process.env.SMTP_USER,
          from: process.env.SMTP_USER,
          subject: `Booking Confirmation - ${newBooking.tripType} Trip ✔`,
          html: `
            <h2>Booking Confirmation</h2>
            <p>Dear ${newBooking.customer.name},</p>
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

            <p>Thank you for choosing us. If you have any questions, please contact our support team.</p>

            <p>Best Regards,<br>
            ${process.env.MERCHANT_NAME} Support Team<br>
            <a href="${process.env.MERCHANT_WEBSITE}">${process.env.MERCHANT_WEBSITE}</a>
            </p>
          `,
        });

        console.log(`✅ Email sent successfully to ${newBooking.customer.email}`);
      } catch (error) {
        console.error(`❌ Error sending email:`, error);
      }
    } else {
      console.warn(`⚠️ No customer email provided for booking.`);
    }
    
    return newBooking;
  }

  async findAll(): Promise<Booking[]> {
    return this.bookingRepository.find();
  }

  async findOne(id: number): Promise<Booking> {
    return this.bookingRepository.findOne({ where: { id } });
  }

  async update(id: number, bookingData: Booking): Promise<Booking> {
    await this.bookingRepository.update(id, bookingData);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.bookingRepository.delete(id);
  }
}
