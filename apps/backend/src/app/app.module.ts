import { PaymentModule } from './../modules/payment/payment.module';
import { PaymentService } from './../modules/payment/payment.service';
import { PaymentController } from './../modules/payment/payment.controller';
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CustomerModule } from '../modules/customer/customer.module';
import { BookingModule } from '../modules/booking/booking.module';
import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import '../helpers/handlebars.helpers';
import { UserModule } from '../modules/user/user.module';

// Tailor Management System Modules
import { TailorCustomerModule } from '../modules/tailor-customer/tailor-customer.module';
import { MeasurementModule } from '../modules/measurement/measurement.module';
import { WorkerModule } from '../modules/worker/worker.module';
import { WorkerRateModule } from '../modules/worker-rate/worker-rate.module';
import { TaskTypeModule } from '../modules/task-type/task-type.module';
import { TailorOrderModule } from '../modules/tailor-order/tailor-order.module';
import { OrderItemModule } from '../modules/order-item/order-item.module';
import { TaskAssignmentModule } from '../modules/task-assignment/task-assignment.module';
import { WorkerPaymentModule } from '../modules/worker-payment/worker-payment.module';
import { CustomerPaymentModule } from '../modules/customer-payment/customer-payment.module';
import { ExpenseModule } from '../modules/expense/expense.module';
import { ReportModule } from '../modules/report/report.module';
import { ReportsModule } from '../modules/reports/reports.module';

@Module({
  imports: [
    // Original Limo Portal Modules
    UserModule,
    PaymentModule,
    CustomerModule,
    BookingModule,
    
    // Tailor Management System Modules
    TailorCustomerModule,
    MeasurementModule,
    WorkerModule,
    WorkerRateModule,
    TaskTypeModule,
    TailorOrderModule,
    OrderItemModule,
    TaskAssignmentModule,
    WorkerPaymentModule,
    CustomerPaymentModule,
    ExpenseModule,
    ReportModule,
    ReportsModule,
    
    ConfigModule.forRoot({ isGlobal: true }), // Loads .env file globally
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USER'),
        password: configService.get<string>('DB_PASS'),
        database: configService.get<string>('DB_NAME'),
        entities: [], // Add your entities here
        synchronize: true, // Set to false in production
        autoLoadEntities: true,
      }),
    }),
    MailerModule.forRoot({
      transport: {
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT,
        secure: process.env.SMTP_SECURE, // upgrade later with STARTTLS
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      },
      defaults: {
        from: '"City Scape Limo" <info@cityscapelimo.com>',
      },
      template: {
        dir: process.cwd() + '/apps/backend/src/email-templates',
        adapter: new HandlebarsAdapter() as never,
        options: {
          strict: true,
        },
      },
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
