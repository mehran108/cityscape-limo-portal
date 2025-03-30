import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UIModule } from '../../ui.module';
import { Router, ActivatedRoute } from '@angular/router';
import { PaymentService } from '../../../services/payment.service';
import { BookingDataService } from '../../../services/booking-data.service';
import { Subscription } from 'rxjs';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ApiService } from '../../../services/api.service';


interface BookingData {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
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
  imports: [CommonModule, UIModule, ReactiveFormsModule],
  templateUrl: './booking-summary.component.html',
  styleUrls: ['./booking-summary.component.scss']
})
export class BookingSummaryComponent implements OnInit, OnDestroy {
  showSummary = true;
  isLoading = false;
  loadingMessage = 'Preparing your booking summary...';
  bookingData: BookingData | null = null;
  private subscription: Subscription = new Subscription();
  bookingForm: FormGroup;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private paymentService: PaymentService,
    private bookingDataService: BookingDataService,
    private apiService: ApiService,
    private fb: FormBuilder
  ) {
    this.bookingForm = this.fb.group({
      customerDetails: this.fb.group({
        name: [''],
        email: [''],
        phone: ['']
      }),
      tripDetails: this.fb.group({
        pickup: [''],
        destination: [''],
        date: [''],
        time: [''],
        flightNo: ['']
      }),
      vehicleDetails: this.fb.group({
        type: [''],
        tripType: [''],
        features: [''],
        childSeat: [false],
        passengers: [0]
      }),
      luggageDetails: this.fb.group({
        count: [0],
        details: ['']
      }),
      priceDetails: this.fb.group({
        basePrice: [0],
        tolls: [0],
        gratuity: [0],
        adminCharges: [0],
        extras: [0],
        discount: [0],
        total: [0]
      })
    });
  }

  ngOnInit() {
    console.log('Component initialized');
    
    // Get booking ID from route
    this.route.params.subscribe(params => {
      const bookingId = params['id'];
      if (bookingId) {
        this.loadBookingData(bookingId);
        return;
      }
    });
    
    // Get initial data if available
    const initialData = this.bookingDataService.getBookingData();
    console.log('Initial booking data:', initialData);
    
    if (initialData) {
      this.bookingData = initialData;
      this.updateFormWithData(initialData);
      setTimeout(() => {
        this.showSummary = false;
        this.isLoading = true;
        this.loadingMessage = 'Initiating payment process...';
        this.initiatePayment();
      }, 3000);
      return;
    }

    // Subscribe to booking data changes
    this.subscription = this.bookingDataService.bookingData$.subscribe((data: BookingData) => {
      console.log('Received booking data:', data);
      
      if (data) {
        this.bookingData = data;
        this.updateFormWithData(data);
        setTimeout(() => {
          this.showSummary = false;
          this.isLoading = true;
          this.loadingMessage = 'Initiating payment process...';
          this.initiatePayment();
        }, 1000);
      } else {
        console.error('No booking data received');
        this.router.navigate(['/admin/booking-form']);
      }
    });
  }

  private loadBookingData(bookingId: string) {
    this.isLoading = true;
    this.loadingMessage = 'Loading booking details...';
    
    this.apiService.getBooking(bookingId).subscribe({
      next: (booking: any) => {
        console.log('Loaded booking data:', booking);
        
        // Transform booking data to match BookingData interface
        this.bookingData = {
          customerName: booking.customer.name,
          customerEmail: booking.customer.email,
          customerPhone: booking.customer.phone,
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

        this.updateFormWithData(this.bookingData);
        this.isLoading = false;
      },
      error: (error: Error) => {
        console.error('Error loading booking:', error);
        this.loadingMessage = 'Failed to load booking details. Please try again.';
        this.isLoading = false;
      }
    });
  }

  private updateFormWithData(data: BookingData) {
    console.log('Updating form with data:', data);
    
    this.bookingForm.patchValue({
      customerDetails: {
        name: data.customerName || '',
        email: data.customerEmail || '',
        phone: data.customerPhone || ''
      },
      tripDetails: {
        pickup: data.pickupLocation || '',
        destination: data.destination || '',
        date: data.scheduledDate || '',
        time: data.scheduledTime || '',
        flightNo: data.flightNo || ''
      },
      vehicleDetails: {
        type: data.vehicleType || '',
        tripType: data.tripType || '',
        features: Array.isArray(data.vehicleFeatures) ? data.vehicleFeatures.join(', ') : '',
        childSeat: data.childSeat || false,
        passengers: data.passengerCount || 0
      },
      luggageDetails: {
        count: data.luggageCount || 0,
        details: data.luggageDetails || ''
      },
      priceDetails: {
        basePrice: data.basePrice || 0,
        tolls: data.tolls || 0,
        gratuity: data.gratuity || 0,
        adminCharges: data.administrativeCharges || 0,
        extras: data.extras || 0,
        discount: data.discount || 0,
        total: data.totalPrice || 0
      }
    });
  }

  private initiatePayment() {
    if (!this.bookingData) {
      console.error('No booking data available for payment');
      return;
    }

    const sessionData = {
      amount: this.bookingData.totalPrice,
      customerEmail: this.bookingData.customerEmail,
      bookingId: this.bookingData.bookingId,
      successUrl: `${window.location.origin}/admin/booking-success`
    };

    console.log('Initiating payment with data:', sessionData);

    this.paymentService.createCheckoutSession(sessionData)
      .catch(error => {
        console.error('Error in payment flow:', error);
        this.loadingMessage = 'Payment initiation failed. Please try again.';
        this.isLoading = false;
      });
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}

