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

@Module({
  imports: [
    PaymentModule,
    CustomerModule,
    BookingModule,
    ConfigModule.forRoot({ isGlobal: true }), // Loads .env file globally
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        // host: configService.get<string>('DB_HOST'),
        // port: configService.get<number>('DB_PORT'),
        // username: configService.get<string>('DB_USER'),
        // password: configService.get<string>('DB_PASS'),
        // database: configService.get<string>('DB_NAME'),
        host: '134.255.183.95',
        port: 3306,
        username: 'limo_user',
        password: 'Abcd@1234',
        database: 'cityscape_limo',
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
        from: '"nest-modules" <modules@nestjs.com>',
      },
      template: {
        dir: process.cwd() + '/templates/',
        adapter: new HandlebarsAdapter(), // or new PugAdapter()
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
