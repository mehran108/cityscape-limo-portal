/*
https://docs.nestjs.com/modules
*/

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { Payment } from './payment';
@Module({
    imports: [TypeOrmModule.forFeature([Payment])],
    providers: [PaymentService],
    controllers: [PaymentController ],
})
export class PaymentModule {}
