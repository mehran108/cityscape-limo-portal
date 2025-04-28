import { Controller, Get, Param, Res } from '@nestjs/common';
import { Response } from 'express';
import { PdfService } from '../../services/pdf.service';
import { BookingService } from '../booking/booking.service';
import moment from 'moment';
@Controller('pdf')
export class PdfController {
  constructor(
    private readonly pdfService: PdfService,
    private readonly bookingService: BookingService,
  ) {}
   //for invoice-email template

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
        scheduledDateTime: moment.utc(booking.scheduledDate).format('YYYY-MM-DD HH:mm:ss'),
        pickupLocation: booking.pickupLocation,
        destination: booking.destination,
        vehicleType: booking.vehicleType,
        noOfPassengers: Number(booking.passengerCount),
        noOfLuggages: Number(booking.luggageCount),
        luggageInfo: booking.luggageDetails,
        baseFare: Number(booking.basePrice),
        tolls: Number(booking.tolls),
        gratuity: Number(booking.gratuity),
        discount: Number(booking.discount),
        extrasDetails: booking.extrasDetails,
        extras: Number(booking.extras),
        administrativeCharges: Number(booking.administrativeCharges),
        totalAmount: Number(booking.totalPrice),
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
  
  //for booking-summary detail invice using action button in booking list
  // @Get('booking/:bookingId')
  // async downloadBookingSummary(
  //   @Param('bookingId') bookingId: string,
  //   @Res() res: Response,
  // ) {
  //   try {
  //     // Get booking details
  //     const booking = await this.bookingService.findOne(parseInt(bookingId, 10));

  //     if (!booking) {
  //       return res.status(404).json({ message: 'Booking not found' });
  //     }

  //     // Generate PDF
  //     const pdfBuffer = await this.pdfService.generateBookingSummaryPdf({
  //       bookingId: booking.id,
  //       customerName: booking.customer.name,
  //       customerEmail: booking.customer.email,
  //       customerPhone: booking.customer.phone,
  //       scheduledDate: booking.scheduledDate,
  //       scheduledTime: booking.scheduledTime,
  //       pickupLocation: booking.pickupLocation,
  //       destination: booking.destination,
  //       vehicleType: booking.vehicleType,
  //       tripType: booking.tripType,
  //       vehicleAddons: booking.vehicleAddons,
  //       flightNo: booking.flightNo,
  //       noOfHours: booking.noOfHours,
  //       isChildPresent: booking.isChildPresent,
  //       extraChildSeat: booking.extraChildSeat,
  //       passengerCount: booking.passengerCount,
  //       luggageCount: booking.luggageCount,
  //       luggageDetails: booking.luggageDetails,
  //       basePrice: booking.basePrice,
  //       tolls: booking.tolls,
  //       gratuity: booking.gratuity,
  //       administrativeCharges: booking.administrativeCharges,
  //       extras: booking.extras,
  //       discount: booking.discount,
  //       totalPrice: booking.totalPrice,
  //       status: booking.status,
  //       extrasDetails: booking.extrasDetails,
  //     });

  //     // Set response headers
  //     res.setHeader('Content-Type', 'application/pdf');
  //     res.setHeader(
  //       'Content-Disposition',
  //       `attachment; filename=booking-summary-${booking.id}.pdf`,
  //     );

  //     // Send the PDF
  //     res.send(pdfBuffer);
  //   } catch (error) {
  //     console.error('Error generating PDF:', error);
  //     return res.status(500).json({ message: 'Error generating PDF' });
  //   }
  // }
} 