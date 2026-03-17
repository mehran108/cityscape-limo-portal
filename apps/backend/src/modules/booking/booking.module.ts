import { Module } from '@nestjs/common';
import { BookingController } from './booking.controller';
import { BookingService } from './booking.service';
import { MailerModule } from '@nestjs-modules/mailer';

@Module({
    imports: [MailerModule],
    controllers: [BookingController],
    providers: [BookingService],
    exports: [BookingService]
})
export class BookingModule {}
