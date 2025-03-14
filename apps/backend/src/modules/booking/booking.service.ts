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
    
    // Send confirmation email
    if (newBooking.customer && newBooking.customer.id) {
      this
      .mailerService
      .sendMail({
        to: newBooking.customer.email, // list of receivers
        from: process.env.SMTP_USER, // sender address
        subject: 'Testing Nest MailerModule ✔', // Subject line
        text: 'welcome', // plaintext body
        html: '<b>welcome</b>', // HTML body content
      })
      .then((success) => {
        console.log(success)
      })
      .catch((err) => {
        console.log(err)
      });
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
