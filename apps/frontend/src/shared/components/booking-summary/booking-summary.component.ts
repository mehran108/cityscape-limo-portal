import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UIModule } from '../../ui.module';
import { Router, ActivatedRoute } from '@angular/router';
import { PaymentService } from '../../../services/payment.service';
import { BookingDataService } from '../../../services/booking-data.service';
import { firstValueFrom, Subscription } from 'rxjs';
import { ApiService } from '../../../services/api.service';
import { MessageService } from 'primeng/api';
import { formatUtcDate } from 'apps/frontend/src/utils/date-utils';

interface BookingData {
  id?: string | number;
  customer: {
    id: number;
    name: string;
    email: string;
    phone: string;
  };
  pickupLocation: string;
  destination: string;
  scheduledDate: string;
  scheduledTime: string;
  flightNo: string;
  vehicleType: string;
  tripType: string;
  vehicleFeatures: string[];
  childSeat: boolean;
  passengerCount: number;
  luggageCount: number;
  luggageDetails: string;
  basePrice: number;
  tolls: number;
  gratuity: number;
  administrativeCharges: number;
  extras: number;
  discount: number;
  totalPrice: number;
  bookingId: string;
  isPaid: boolean;
}

@Component({
  selector: 'app-booking-summary',
  standalone: true,
  imports: [CommonModule, UIModule],
  templateUrl: './booking-summary.component.html',
  styleUrls: ['./booking-summary.component.scss'],
  providers: [MessageService]
})
export class BookingSummaryComponent implements OnInit, OnDestroy {
  showSummary = true;
  isLoading = false;
  isRedirecting = false;
  isViewLoader = false;
  loadingMessage = 'Loading booking details...';
  bookingData: BookingData | null = null;
  isPaid = false;
  error: string | null = null;
  private subscription: Subscription | null = null;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private paymentService: PaymentService,
    private bookingDataService: BookingDataService,
    private apiService: ApiService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(async params => {
      if (params['id']) {
        const isPaymentView = params['payment'] === 'true';
        await this.loadBookingData(params['id'], isPaymentView);
        if (this.isPaid) {
          this.showPaymentSuccessMessage();
        }
      }
    });
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  private async loadBookingData(bookingId: string, isPaymentView: boolean) {
    await this.checkPaymentStatus(bookingId);
    if (isPaymentView) {
      this.initiatePayment();
      return;
    }
    this.isLoading = true;
    this.loadingMessage = 'Loading booking details...';
    
    this.apiService.getBooking(bookingId).subscribe({
      next: (booking: any) => {
        console.log('Loaded booking data:', booking);
        
        // Transform booking data to match BookingData interface
        this.bookingData = {
          customer: {
            id: booking.customer.id,
            name: booking.customer.name,
            email: booking.customer.email,
            phone: booking.customer.phone
          },
          pickupLocation: booking.pickupLocation,
          destination: booking.destination,
          scheduledDate: booking.scheduledDate,
          scheduledTime: booking.scheduledTime,
          flightNo: booking.flightNo,
          vehicleType: booking.vehicleType,
          tripType: booking.tripType,
          vehicleFeatures: booking.vehicleAddons ? booking.vehicleAddons.split(', ') : [],
          childSeat: booking.extraChildSeat,
          passengerCount: booking.passengerCount,
          luggageCount: booking.luggageCount,
          luggageDetails: booking.luggageDetails,
          basePrice: booking.basePrice,
          tolls: booking.tolls,
          gratuity: booking.gratuity,
          administrativeCharges: booking.administrativeCharges,
          extras: booking.extras,
          discount: booking.discount,
          totalPrice: booking.totalPrice,
          bookingId: booking.id,
          isPaid: booking.isPaid
        };

        this.isLoading = false;
        //  this.initiatePayment();
      },
      error: (error: Error) => {
        console.error('Error loading booking:', error);
        this.loadingMessage = 'Failed to load booking details. Please try again.';
        this.isLoading = false;
      }
    });
  }

  private async checkPaymentStatus(bookingId: string) {
    try {
      const response = await firstValueFrom(this.apiService.getBooking(bookingId));
      this.bookingData = {
        ...response,
        bookingId: bookingId // Ensure bookingId is set correctly
      };
      if (this.bookingData) {
        this.isPaid = this.bookingData.isPaid;
      }
    } catch (error) {
      console.error('Error checking payment status:', error);
      this.error = 'Failed to check payment status';
    }
  }

  private initiatePayment() {
    if (this.bookingData && !this.isPaid) {
      this.isViewLoader = true;
      this.isRedirecting = true;
      const paymentData = {
        amount: this.bookingData.totalPrice,
        customerEmail: this.bookingData.customer.email,
        bookingId: this.bookingData.bookingId || this.bookingData.id // Fallback to id if bookingId is not set
      };

      this.paymentService.createCheckoutSession(paymentData).catch((error: Error) => {
        this.isRedirecting = false;
        this.isViewLoader = false;
        this.error = error.message || 'Payment processing failed. Please try again.';
      });
    }
  }

  private showPaymentSuccessMessage() {
    this.messageService.add({
      severity: 'success',
      summary: 'Payment Confirmed',
      detail: 'Thank you! Your payment has been successfully processed. Your booking is now confirmed.',
      life: 5000,
      styleClass: 'payment-success-toast'
    });
  }

  getUtcScheduledDate(): string {
    if (!this.bookingData) return '';
    return formatUtcDate(this.bookingData.scheduledDate);
  }

  getUtcScheduledTime(): string {
    if (!this.bookingData) return '';
    // If scheduledTime is a separate field, combine with date for full UTC, else just use date
    if (this.bookingData.scheduledTime) {
      const date = new Date(this.bookingData.scheduledDate);
      const time = new Date(this.bookingData.scheduledTime);
      date.setUTCHours(time.getUTCHours());
      date.setUTCMinutes(time.getUTCMinutes());
      return formatUtcDate(date);
    }
    return formatUtcDate(this.bookingData.scheduledDate);
  }
}

