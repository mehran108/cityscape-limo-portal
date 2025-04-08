import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UIModule } from '../../ui.module';
import { Router, ActivatedRoute } from '@angular/router';
import { PaymentService } from '../../../services/payment.service';
import { BookingDataService } from '../../../services/booking-data.service';
import { firstValueFrom, Subscription } from 'rxjs';
import { ApiService } from '../../../services/api.service';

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
  styleUrls: ['./booking-summary.component.scss']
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
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(async params => {
      if (params['id']) {
        const isPaymentView = params['payment'] === 'true';
        this.loadBookingData(params['id'], isPaymentView);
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
}

