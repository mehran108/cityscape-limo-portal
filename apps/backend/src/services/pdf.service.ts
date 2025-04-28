import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import {Moment  } from 'moment';
import moment from 'moment';
@Injectable()
export class PdfService {
  async generateInvoicePdf(data: {
    invoiceNumber: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    paymentDate: Date;
    scheduledDateTime: string;
    pickupLocation: string;
    destination: string;
    vehicleType: string;
    noOfPassengers: number;
    noOfLuggages: number;
    luggageInfo?: string;
    baseFare: number;
    tolls: number;
    gratuity: number;
    administrativeCharges: number;
    extras: number;
    discount: number;
    extrasDetails?: string;

    totalAmount: number;
  }): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Define colors
      const primaryColor = '#1976d2';
      const secondaryColor = '#666666';
      const accentColor = '#2196f3';

      // --- HEADER LAYOUT ---
      const headerY = 40; // Top margin
      const logoWidth = 80; // Make logo smaller to match text block height
      const logoHeight = 80; // Adjust as needed

      // Draw logo (left)
      let logoPath: string | undefined;
      try {
        const possibleLogoPaths = [
          path.join(process.cwd(), 'apps/frontend/src/assets/images/cityscape-logo.png'),
          path.join(process.cwd(), 'src/assets/images/cityscape-logo.png'),
          path.join(process.cwd(), 'assets/images/cityscape-logo.png'),
          path.join(process.cwd(), 'public/images/cityscape-logo.png'),
        ];
        logoPath = possibleLogoPaths.find(p => fs.existsSync(p));
        if (logoPath) {
          doc.image(logoPath, 50, headerY, { width: logoWidth, height: logoHeight });
        }
      } catch (error) {
        console.error('Error loading logo:', error);
      }

      // Draw company info (right, same y as logo)
      const companyInfoX = 400;
      const companyInfoY = headerY;
      const companyInfoWidth = 150;
      doc.fontSize(10).fill(secondaryColor);
      const companyInfoLines = [
        'Cityscape Limo',
        '678 Shore Rd',
        'Lindenhurst, NY 11757, USA',
        'Tel: +1(631) 988-7347',
        'Email: info@cityscapelimo.com'
      ];
      companyInfoLines.forEach((line, idx) => {
        doc.text(line, companyInfoX, companyInfoY + idx * 14, { align: 'right', width: companyInfoWidth });
      });

      // Calculate the bottom Y of the header block (whichever is taller: logo or company info)
      const companyInfoBlockHeight = companyInfoLines.length * 14;
      const headerBlockHeight = Math.max(logoHeight, companyInfoBlockHeight);
      const headerBottomY = headerY + headerBlockHeight + 10; // 10px margin below

      // Draw a line below the header
      doc.moveTo(50, headerBottomY)
         .lineTo(550, headerBottomY)
         .strokeColor(accentColor)
         .stroke();

      // Draw date and invoice number BELOW the header, aligned left and right
      const infoY = headerBottomY + 20;
      doc.fontSize(10)
         .fill(secondaryColor)
         .text(`Date: ${moment.utc(data.scheduledDateTime).format('YYYY-MM-DD HH:mm')}`, 50, infoY, { align: 'left' })
         .text(`Invoice #: ${data.invoiceNumber}`, 400, infoY, { align: 'right' });

      // Customer Information Section
      doc.roundedRect(50, 200, 500, 100, 5)
         .fill('#f5f5f5');
      
      doc.fill(primaryColor)
         .fontSize(14)
         .text('Customer Information:', 70, 215);
      
      doc.fontSize(10)
         .fill(secondaryColor)
         .text(`Name: ${data.customerName}`, 70, 240)
         .text(`Email: ${data.customerEmail}`, 70, 260)
         .text(`Phone: ${data.customerPhone}`, 70, 280);

      // Trip Details Section
      doc.roundedRect(50, 320, 500, 480, 5)
         .fill('#f5f5f5');

      doc.fill(primaryColor)
         .fontSize(14)
         .text('Trip Details:', 70, 335);

      // Improved spacing for trip details
      const tripStartY = 360;
      const lineSpacing = 25;

      // Pickup Location
      doc.fontSize(10)
         .fill(secondaryColor)
         .text('Pickup Location:', 70, tripStartY);
      doc.fontSize(9)
         .text(data.pickupLocation, 70, tripStartY + 15, { width: 460 });

      // Destination
      doc.fontSize(10)
         .text('Destination:', 70, tripStartY + lineSpacing + 25);
      doc.fontSize(9)
         .text(data.destination, 70, tripStartY + lineSpacing + 40, { width: 460 });

      // Vehicle and Passenger details in two columns
      const leftColumnX = 70;
      const rightColumnX = 300;
      const detailsStartY = tripStartY + (lineSpacing * 3) + 40;

      // Left Column
      doc.fontSize(10)
         .text('Vehicle Type:', leftColumnX, detailsStartY)
         .text(data.vehicleType, leftColumnX + 85, detailsStartY)
         .text('Scheduled Date:', leftColumnX, detailsStartY + lineSpacing)
         .text(moment.utc(data.scheduledDateTime).format('YYYY-MM-DD HH:mm'), leftColumnX + 85, detailsStartY + lineSpacing)
         .text('Scheduled Time:', leftColumnX, detailsStartY + (lineSpacing * 2))
         .text(moment.utc(data.scheduledDateTime).format('YYYY-MM-DD HH:mm'), leftColumnX + 85, detailsStartY + (lineSpacing * 2));

      // Right Column
      doc.text('Passengers:', rightColumnX, detailsStartY)
         .text(data.noOfPassengers.toString(), rightColumnX + 85, detailsStartY)
         .text('Luggage:', rightColumnX, detailsStartY + lineSpacing)
         .text(data.noOfLuggages.toString(), rightColumnX + 85, detailsStartY + lineSpacing);

      if (data.luggageInfo) {
        doc.text('luggageInfo:', leftColumnX, detailsStartY + (lineSpacing * 3))
           .text(data.luggageInfo, leftColumnX + 85, detailsStartY + (lineSpacing * 3), { width: 375 });
      }

      // Payment Details Section - Adjusted to fit on first page
      const paymentSectionY = 520;
      doc.roundedRect(50, paymentSectionY, 500, 150, 5)
         .fill('#f5f5f5');

      doc.fill(primaryColor)
         .fontSize(14)
         .text('Payment Details:', 70, paymentSectionY + 15);

      // Payment details in two columns for better space usage
      const leftColX = 70;
      const rightColX = 300;
      const paymentStartY = paymentSectionY + 45;
      const paymentSpacing = 25;

      doc.fontSize(10)
         .fill(secondaryColor);

      // Left column
      let currentLeftY = paymentStartY;
      if(data.baseFare && data.baseFare > 0) {
        doc.text('Base Fare:', leftColX, currentLeftY)
           .text(`$${data.baseFare.toFixed(2)}`, leftColX + 150, currentLeftY);
        currentLeftY += paymentSpacing;
      }

      if (data.administrativeCharges && data.administrativeCharges > 0) {
        doc.text('Administrative Charges:', leftColX, currentLeftY)
           .text(`$${data.administrativeCharges.toFixed(2)}`, leftColX + 150, currentLeftY);
        currentLeftY += paymentSpacing;
      }

      if (data.extras && data.extras > 0) {
        doc.text('Extras:', leftColX, currentLeftY)
           .text(`$${data.extras.toFixed(2)}`, leftColX + 150, currentLeftY);
        currentLeftY += paymentSpacing;

        // Add extras details if they exist
        if (data.extrasDetails) {
          doc.fontSize(9)
             .text('Extras Details:', leftColX, currentLeftY)
             .text(data.extrasDetails, leftColX + 85, currentLeftY, { width: 200 });
          currentLeftY += paymentSpacing;
          doc.fontSize(10); // Reset font size
        }
      }

      // Right column
      let currentRightY = paymentStartY;
      if(data.tolls && data.tolls > 0) {
        doc.text('Tolls:', rightColX, currentRightY)
           .text(`$${data.tolls.toFixed(2)}`, rightColX + 150, currentRightY);
        currentRightY += paymentSpacing;
      }

      if(data.gratuity && data.gratuity > 0) {
        doc.text('Gratuity:', rightColX, currentRightY)
           .text(`$${data.gratuity.toFixed(2)}`, rightColX + 150, currentRightY);
        currentRightY += paymentSpacing;
      }

      if(data.discount && data.discount > 0) {
        doc.text('Discount:', rightColX, currentRightY)
           .text(`-$${data.discount.toFixed(2)}`, rightColX + 150, currentRightY);
        currentRightY += paymentSpacing;
      }

      // Calculate the maximum Y position reached
      const maxY = Math.max(currentLeftY, currentRightY);

      // Total amount at the bottom with proper spacing
      doc.moveTo(70, maxY + paymentSpacing)
         .lineTo(530, maxY + paymentSpacing)
         .strokeColor(accentColor)
         .stroke();

      // Total Amount
      doc.fontSize(12)
         .fill(primaryColor)
         .text('Total Amount:', 70, maxY + (paymentSpacing * 1.5))
         .text(`$${data.totalAmount.toFixed(2)}`, 450, maxY + (paymentSpacing * 1.5), { align: 'right' });

      // // Draw a line above the thank you message
      // const thankYouY = Math.min(maxY + (paymentSpacing * 4), 680);
      // doc.moveTo(50, thankYouY)
      //    .lineTo(550, thankYouY)
      //    .strokeColor('#e0e0e0')
      //    .stroke();

      // // Thank you message with improved styling
      // doc.fontSize(9)
      //    .fill('#666666')
      //    .text('Thank you for choosing Cityscape Limo Service. We appreciate your business!',
      //          50, thankYouY + 15, 
      //          { 
      //            align: 'center',
      //            width: 500,
      //            characterSpacing: 0.5
      //          });

      doc.end();
    });
  }

  // async generateBookingSummaryPdf(data: {
  //   bookingId: number;
  //   customerName: string;
  //   customerEmail: string;
  //   customerPhone: string;
  //   scheduledDate: Date;
  //   scheduledTime: Date;
  //   pickupLocation: string;
  //   destination: string;
  //   vehicleType: string;
  //   tripType: string;
  //   vehicleAddons: string;
  //   flightNo: string;
  //   noOfHours: number;
  //   isChildPresent: boolean;
  //   extraChildSeat: boolean;
  //   passengerCount: number;
  //   luggageCount: number;
  //   luggageDetails: string;
  //   basePrice: number;
  //   tolls: number;
  //   gratuity: number;
  //   administrativeCharges: number;
  //   extras: number;
  //   discount: number;
  //   totalPrice: number;
  //   status: string;
  //   extrasDetails: string;

  // }): Promise<Buffer> {
  //   return new Promise((resolve, reject) => {
  //     const doc = new PDFDocument({ size: 'A4', margin: 50 });
  //     const chunks: Buffer[] = [];

  //     doc.on('data', (chunk) => chunks.push(chunk));
  //     doc.on('end', () => resolve(Buffer.concat(chunks)));
  //     doc.on('error', reject);

  //     // Add logo
  //     const logoPath = path.join(__dirname, '../../frontend/src/assets/images/cityscape-logo.png');
  //     if (fs.existsSync(logoPath)) {
  //       doc.image(logoPath, 50, 50, { width: 100 });
  //     }

  //     // Header
  //     doc.fontSize(20).text('BOOKING SUMMARY', { align: 'center' });
  //     doc.moveDown();
  //     doc.fontSize(12).text(`Booking #: ${data.bookingId}`, { align: 'right' });
  //     doc.moveDown();

  //     // Customer Information
  //     doc.fontSize(14).text('Customer Information:');
  //     doc.fontSize(12).text(`Name: ${data.customerName}`);
  //     doc.text(`Email: ${data.customerEmail}`);
  //     doc.text(`Phone: ${data.customerPhone}`);
  //     doc.moveDown();

  //     // Trip Details
  //     doc.fontSize(14).text('Trip Details:');
  //     doc.fontSize(12).text(`Trip Type: ${data.tripType}`);
  //     doc.text(`Pickup Location: ${data.pickupLocation}`);
  //     doc.text(`Destination: ${data.destination}`);
  //     doc.text(`Vehicle Type: ${data.vehicleType}`);
  //     doc.text(`Scheduled Date: ${new Date(data.scheduledDate).toLocaleDateString()}`);
  //     doc.text(`Scheduled Time: ${new Date(data.scheduledTime).toLocaleTimeString()}`);
  //     if (data.flightNo) {
  //       doc.text(`Flight Number: ${data.flightNo}`);
  //     }
  //     doc.text(`Passengers: ${data.passengerCount}`);
  //     doc.text(`Luggage: ${data.luggageCount}`);
  //     if (data.luggageDetails) {
  //       doc.text(`Luggage Details: ${data.luggageDetails}`);
  //     }
  //     if (data.vehicleAddons) {
  //       doc.text(`Vehicle Add-ons: ${data.vehicleAddons}`);
  //     }
  //     doc.text(`
}

function formatUtcDate(date: Date | string | number): string {
  const d = new Date(date);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')} ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')} UTC`;
}