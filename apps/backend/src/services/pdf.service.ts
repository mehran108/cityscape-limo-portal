import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

@Injectable()
export class PdfService {
  async generateInvoicePdf(data: {
    invoiceNumber: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    paymentDate: Date;
    scheduledDateTime: Date;
    pickupLocation: string;
    destination: string;
    vehicleType: string;
    noOfPassengers: number;
    noOfLuggages: number;
    notes?: string;
    baseFare: number;
    additionalCharges?: number;
    tax: number;
    totalAmount: number;
  }): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Add logo
      const logoPath = path.join(__dirname, '../../frontend/src/assets/images/cityscape-logo.png');
      if (fs.existsSync(logoPath)) {
        doc.image(logoPath, 50, 50, { width: 100 });
      }

      // Header
      doc.fontSize(20).text('INVOICE', { align: 'center' });
      doc.moveDown();
      doc.fontSize(12).text(`Invoice #: ${data.invoiceNumber}`, { align: 'right' });
      doc.moveDown();

      // Customer Information
      doc.fontSize(14).text('Customer Information:');
      doc.fontSize(12).text(`Name: ${data.customerName}`);
      doc.text(`Email: ${data.customerEmail}`);
      doc.text(`Phone: ${data.customerPhone}`);
      doc.moveDown();

      // Trip Details
      doc.fontSize(14).text('Trip Details:');
      doc.fontSize(12).text(`Pickup Location: ${data.pickupLocation}`);
      doc.text(`Destination: ${data.destination}`);
      doc.text(`Vehicle Type: ${data.vehicleType}`);
      doc.text(`Passengers: ${data.noOfPassengers}`);
      doc.text(`Luggage: ${data.noOfLuggages}`);
      if (data.notes) {
        doc.text(`Notes: ${data.notes}`);
      }
      doc.moveDown();

      // Payment Details
      doc.fontSize(14).text('Payment Details:');
      doc.fontSize(12).text(`Base Fare: $${data.baseFare.toFixed(2)}`);
      if (data.additionalCharges) {
        doc.text(`Additional Charges: $${data.additionalCharges.toFixed(2)}`);
      }
      doc.text(`Tax: $${data.tax.toFixed(2)}`);
      doc.moveDown();
      doc.fontSize(16).text(`Total Amount: $${data.totalAmount.toFixed(2)}`, { align: 'right' });
      doc.moveDown();

      // Footer
      doc.fontSize(10).text(
        `Generated on ${new Date().toLocaleDateString()}`,
        { align: 'center' }
      );

      doc.end();
    });
  }
} 