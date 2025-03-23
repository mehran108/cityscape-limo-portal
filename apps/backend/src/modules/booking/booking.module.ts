/*
https://docs.nestjs.com/modules
*/

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingController } from './booking.controller';
import { BookingService } from './booking.service';
import { Booking } from './booking';
import { MailerModule } from '@nestjs-modules/mailer';
import { Customer } from '../customer/customer';
import { Payment } from '../payment/payment';

@Module({
    imports: [
        TypeOrmModule.forFeature([Booking, Customer, Payment]),
        MailerModule
    ],
    controllers: [BookingController],
    providers: [BookingService],
    exports: [BookingService]
})
export class BookingModule {}
