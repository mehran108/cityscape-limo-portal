/*
https://docs.nestjs.com/modules
*/

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingController } from './booking.controller';
import { BookingService } from './booking.service';
import { Booking } from './booking';
import { MailerModule } from '@nestjs-modules/mailer';

@Module({
    imports: [TypeOrmModule.forFeature([Booking]), MailerModule],
    controllers: [BookingController],
    providers: [BookingService],
})
export class BookingModule {}
