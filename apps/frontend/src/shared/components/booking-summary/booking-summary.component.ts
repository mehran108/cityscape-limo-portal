import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UIModule } from '../../ui.module';
import { Router, ActivatedRoute } from '@angular/router';
import { PaymentService } from '../../../services/payment.service';
import { BookingDataService } from '../../../services/booking-data.service';
import { Subscription } from 'rxjs';
import { ApiService } from '../../../services/api.service';

interface BookingData {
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
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.loadBookingData(params['id']);
      } else {
        this.bookingData = this.bookingDataService.getBookingData();
        if (this.bookingData?.bookingId) {
          this.checkPaymentStatus(this.bookingData.bookingId);
          this.initiatePayment();
        }
      }
    });
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  private loadBookingData(bookingId: string) {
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
          bookingId: booking.id
        };

        this.isLoading = false;
        this.initiatePayment();
      },
      error: (error: Error) => {
        console.error('Error loading booking:', error);
        this.loadingMessage = 'Failed to load booking details. Please try again.';
        this.isLoading = false;
      }
    });
  }

  private checkPaymentStatus(bookingId: string) {
    this.apiService.getBooking(bookingId).subscribe({
      next: (booking: any) => {
        this.isPaid = booking.isPaid;
      },
      error: (error: Error) => {
        console.error('Error checking payment status:', error);
      }
    });
  }

  private initiatePayment() {
    if (this.bookingData && !this.isPaid) {
      this.isRedirecting = true;
      const paymentData = {
        amount: this.bookingData.totalPrice,
        customerEmail: this.bookingData.customer.email,
        bookingId: this.bookingData.bookingId
      };

      this.paymentService.createCheckoutSession(paymentData).catch((error: Error) => {
        this.isRedirecting = false;
        this.error = error.message || 'Payment processing failed. Please try again.';
      });
    }
  }
}

