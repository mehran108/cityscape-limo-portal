import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { FirebaseService } from '../firebase/firebase.service';

@Injectable()
export class BookingService {
  constructor(
    private readonly firebase: FirebaseService,
    private readonly mailerService: MailerService,
  ) {}

  private toBooking(id: string, data: any) {
    return {
      id,
      ...data,
      scheduledDate: data.scheduledDate?.toDate?.() ?? data.scheduledDate,
    };
  }

  async create(bookingData: any): Promise<any> {
    try {
      const customerId = bookingData.customer?.id ?? bookingData.customer_id;
      if (!customerId) throw new Error('Customer ID is required');

      const customerDoc = await this.firebase.collection('customers').doc(String(customerId)).get();
      if (!customerDoc.exists) throw new Error(`Customer not found with ID: ${customerId}`);
      const customer = { id: customerDoc.id, ...customerDoc.data() };

      const payload = { ...bookingData, customer_id: String(customerId) };
      delete payload.customer;
      const ref = await this.firebase.collection('bookings').add(payload);
      const newBooking = { id: ref.id, ...payload };

      if (customer['email']) {
        try {
          await this.mailerService.sendMail({
            to: customer['email'],
            cc: process.env.SMTP_USER,
            from: process.env.SMTP_USER,
            subject: `Booking Confirmation - ${newBooking.tripType} Trip ✔`,
            template: 'booking-confirmation',
            attachments: [
              { filename: 'cityscape-logo.png', path: './apps/frontend/src/assets/images/cityscape-logo.png', cid: 'company-logo' },
              { filename: 'facebook-icon.png', path: './apps/frontend/src/assets/images/facebook-icon.png', cid: 'facebook-icon' },
              { filename: 'whatsapp-icon.png', path: './apps/frontend/src/assets/images/whatsapp-icon.png', cid: 'whatsapp-icon' },
              { filename: 'instagram-icon.png', path: './apps/frontend/src/assets/images/instagram-icon.png', cid: 'instagram-icon' },
            ],
            context: {
              customerName: customer['name'],
              amount: newBooking.totalPrice,
              scheduledDateTime: newBooking.scheduledDate,
              paymentLink: `${process.env.APP_HOST}/#/booking-summary`,
              pickupLocation: newBooking.pickupLocation,
              destination: newBooking.destination,
              vehicleType: newBooking.vehicleType,
              noOfPassengers: newBooking.passengerCount,
              noOfLuggages: newBooking.luggageCount,
              notes: newBooking.luggageDetails,
              currentYear: new Date().getFullYear(),
            },
          });
          console.log(`✅ Email sent successfully to ${customer['email']}`);
        } catch (error) {
          console.error(`❌ Error sending email:`, error.message);
        }
      }

      return newBooking;
    } catch (error) {
      console.error('Error creating booking:', error);
      throw error;
    }
  }

  async findAll(): Promise<any[]> {
    const snapshot = await this.firebase.collection('bookings').get();
    const bookings = await Promise.all(
      snapshot.docs.map(async (doc) => {
        const data = doc.data();
        let customer = null;
        if (data.customer_id) {
          const cDoc = await this.firebase.collection('customers').doc(data.customer_id).get();
          if (cDoc.exists) customer = { id: cDoc.id, ...cDoc.data() };
        }
        return { ...this.toBooking(doc.id, data), customer };
      }),
    );
    return bookings;
  }

  async findOne(id: string): Promise<any> {
    const doc = await this.firebase.collection('bookings').doc(id).get();
    if (!doc.exists) return null;
    const data = doc.data();
    let customer = null;
    if (data.customer_id) {
      const cDoc = await this.firebase.collection('customers').doc(data.customer_id).get();
      if (cDoc.exists) customer = { id: cDoc.id, ...cDoc.data() };
    }
    const paymentSnap = await this.firebase.collection('payments')
      .where('booking_id', '==', id).where('status', '==', 'completed').limit(1).get();
    return { ...this.toBooking(doc.id, data), customer, isPaid: !paymentSnap.empty };
  }

  async update(id: string, bookingData: any): Promise<any> {
    try {
      const customerId = bookingData.customer?.id ?? bookingData.customer_id;
      if (!customerId) throw new Error('Customer ID is required');

      const customerDoc = await this.firebase.collection('customers').doc(String(customerId)).get();
      if (!customerDoc.exists) throw new Error(`Customer not found with ID: ${customerId}`);
      const customer = { id: customerDoc.id, ...customerDoc.data() };

      const payload = { ...bookingData, customer_id: String(customerId) };
      delete payload.customer;
      await this.firebase.collection('bookings').doc(id).update(payload);
      const updatedBooking = await this.findOne(id);

      if (customer['email']) {
        try {
          await this.mailerService.sendMail({
            to: customer['email'],
            cc: process.env.SMTP_USER,
            from: process.env.SMTP_USER,
            subject: `Booking Update Confirmation - ${updatedBooking.tripType} Trip ✔`,
            template: 'booking-confirmation',
            attachments: [
              { filename: 'cityscape-logo.png', path: './apps/frontend/src/assets/images/cityscape-logo.png', cid: 'company-logo' },
              { filename: 'facebook-icon.png', path: './apps/frontend/src/assets/images/facebook-icon.png', cid: 'facebook-icon' },
              { filename: 'whatsapp-icon.png', path: './apps/frontend/src/assets/images/whatsapp-icon.png', cid: 'whatsapp-icon' },
              { filename: 'instagram-icon.png', path: './apps/frontend/src/assets/images/instagram-icon.png', cid: 'instagram-icon' },
            ],
            context: {
              customerName: customer['name'],
              amount: updatedBooking.totalPrice,
              scheduledDateTime: updatedBooking.scheduledDate,
              paymentLink: `${process.env.APP_HOST}/#/booking-summary`,
              pickupLocation: updatedBooking.pickupLocation,
              destination: updatedBooking.destination,
              vehicleType: updatedBooking.vehicleType,
              noOfPassengers: updatedBooking.passengerCount,
              noOfLuggages: updatedBooking.luggageCount,
              notes: updatedBooking.luggageDetails,
              currentYear: new Date().getFullYear(),
            },
          });
          console.log(`✅ Email sent successfully to ${customer['email']}`);
        } catch (error) {
          console.error(`❌ Error sending email:`, error.message);
        }
      }

      return updatedBooking;
    } catch (error) {
      console.error('Error updating booking:', error);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    await this.firebase.collection('bookings').doc(id).delete();
  }
}
