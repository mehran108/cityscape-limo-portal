import { Controller, Get, Param, Res } from '@nestjs/common';
import { Response } from 'express';
import { PdfService } from '../../services/pdf.service';
import { BookingService } from '../booking/booking.service';

@Controller('pdf')
export class PdfController {
  constructor(
    private readonly pdfService: PdfService,
    private readonly bookingService: BookingService,
  ) {}

  @Get('invoice/:bookingId')
  async downloadInvoice(
    @Param('bookingId') bookingId: string,
    @Res() res: Response,
  ) {
    try {
      // Get booking details
      const booking = await this.bookingService.findOne(parseInt(bookingId, 10));

      if (!booking) {
        return res.status(404).json({ message: 'Booking not found' });
      }

      // Generate PDF
      const pdfBuffer = await this.pdfService.generateInvoicePdf({
        invoiceNumber: `INV-${booking.id}`,
        customerName: booking.customer.name,
        customerEmail: booking.customer.email,
        customerPhone: booking.customer.phone,
        paymentDate: new Date(),
        scheduledDateTime: booking.scheduledDateTime,
        pickupLocation: booking.pickupLocation,
        destination: booking.destination,
        vehicleType: booking.vehicleType,
        noOfPassengers: booking.noOfPassengers,
        noOfLuggages: booking.noOfLuggages,
        notes: booking.notes,
        baseFare: booking.baseFare,
        additionalCharges: booking.additionalCharges,
        tax: booking.tax,
        totalAmount: booking.totalAmount,
      });

      // Set response headers
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename=invoice-${booking.id}.pdf`,
      );

      // Send the PDF
      res.send(pdfBuffer);
    } catch (error) {
      console.error('Error generating PDF:', error);
      return res.status(500).json({ message: 'Error generating PDF' });
    }
  }
} 