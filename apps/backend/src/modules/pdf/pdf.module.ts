import { Module } from '@nestjs/common';
import { PdfController } from './pdf.controller';
import { PdfService } from '../../services/pdf.service';
import { BookingModule } from '../booking/booking.module';

@Module({
  imports: [BookingModule],
  controllers: [PdfController],
  providers: [PdfService],
  exports: [PdfService]
})
export class PdfModule {} 