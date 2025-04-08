/*
https://docs.nestjs.com/modules
*/

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { Payment } from './payment';
import { Booking } from '../booking/booking';
import { PdfModule } from '../pdf/pdf.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Payment, Booking]),
        PdfModule
    ],
    providers: [PaymentService],
    controllers: [PaymentController ],
})
export class PaymentModule {}
