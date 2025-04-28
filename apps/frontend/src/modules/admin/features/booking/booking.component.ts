/* eslint-disable @nx/enforce-module-boundaries */
/* eslint-disable @angular-eslint/prefer-standalone */
import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from 'apps/frontend/src/services/api.service';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Router } from '@angular/router';
import { environment } from 'apps/frontend/src/environments/environment';
import { baseURL } from 'apps/frontend/src/environments/environment';
import { formatUtcDate } from 'apps/frontend/src/utils/date-utils';
import moment from 'moment';

interface Booking {
  id: number;
  customerName: string;
  vehicleType: string;
  features: string[];
  tripType: string;
  hasChild: boolean;
  childSeat: boolean;
  luggageDetails: string;
  pickupLocation: string;
  pickupLatLng?: { lat: number; lng: number };
  destination: string;
  destinationLatLng?: { lat: number; lng: number };
  scheduledDateTime: Date;
  customer?: {
    id: number;
    name: string;
    email: string;
    phone: string;
  };
}

@Component({
  selector: 'app-booking',
  standalone: false,
  templateUrl: './booking.component.html',
  styleUrl: './booking.component.css'
})
export class BookingComponent implements OnInit, OnDestroy {
  bookings: Booking[] = [];
  isLoading: boolean = false;

  bookingDialog = false;
  bookingForm: FormGroup;
  minDate: Date = new Date();
  editMode = false;
  selectedBooking: Booking | null = null;

  vehicleTypes: any[] = [
    { label: 'Sedan', value: 'Sedan' },
    { label: 'SUV', value: 'SUV' },
    { label: 'Stretch Limo', value: 'Stretch Limo' },
    { label: 'Van', value: 'Van' }
  ];

  vehicleFeatures: any[] = [
    { label: 'Wi-Fi', value: 'Wi-Fi' },
    { label: 'Mini-Bar', value: 'Mini-Bar' },
    { label: 'Entertainment System', value: 'Entertainment System' },
    { label: 'Premium Sound System', value: 'Premium Sound System' },
    { label: 'Leather Seats', value: 'Leather Seats' }
  ];

  tripTypes: any[] = [
    { label: 'Single Trip', value: 'Single Trip' },
    { label: 'Round Trip', value: 'Round Trip' }
  ];

  constructor(
    private fb: FormBuilder,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
    private apiService: ApiService,
    private router: Router
  ) {
    this.bookingForm = this.createForm();
  }

  ngOnInit() {
    this.getBookings();
    this.initializeLocationAutocomplete();
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
  }

  ngOnDestroy() {
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
  }

  handleVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      this.getBookings();
    }
  };

  getBookings() {
    this.isLoading = true;
    this.apiService.getBookings().subscribe({
      next: (res) => {
        if (res) {
          this.bookings = res.map((booking: any) => ({
            ...booking,
            customerName: booking.customer?.name || 'N/A',
            features: booking.vehicleAddons ? booking.vehicleAddons.split(', ').filter(Boolean) : [],
            scheduledDateTime: booking.scheduledDate ? new Date(booking.scheduledDate) : null,
            scheduledDate: moment.utc(booking.scheduledDate),
            childSeat: booking.extraChildSeat,
          }));
        }
        setTimeout(() => {
          this.isLoading = false;
        }, 1000);
      },
      error: (error) => {
        console.error('Error loading bookings:', error);
        this.isLoading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load bookings',
          life: 3000
        });
      }
    });
  }
  private createForm(): FormGroup {
    return this.fb.group({
      customerName: ['', Validators.required],
      vehicleType: ['', Validators.required],
      features: [[]],
      tripType: ['', Validators.required],
      hasChild: [false],
      childSeat: [false],
      luggageDetails: ['', Validators.required],
      pickupLocation: ['', Validators.required],
      pickupLatLng: [null],
      destination: ['', Validators.required],
      destinationLatLng: [null],
      scheduledDateTime: [null, Validators.required]
    });
  }

  private initializeLocationAutocomplete() {
    // This method will be implemented when we integrate Google Maps
    // It will initialize the autocomplete functionality for pickup and destination fields
  }

  onGlobalFilter(table: any, event: Event) {
    const searchTerm = (event.target as HTMLInputElement).value;
    table.filterGlobal(searchTerm, 'contains');
  }

  // openNew() {
  //   this.editMode = false;
  //   this.selectedBooking = null;
  //   this.bookingForm.reset();
  //   this.bookingForm.patchValue({
  //     scheduledDateTime: new Date(),
  //     features: []
  //   });
  //   this.bookingDialog = true;
  // }

  editBooking(booking: Booking) {
    // Navigate to booking form with the booking ID
    this.router.navigate(['/booking-form'], {
      queryParams: { id: booking.id }
    });
  }

  deleteBooking(booking: Booking) {
    this.confirmationService.confirm({
      message: 'Are you sure you want to delete this booking?',
      header: 'Confirm',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.bookings = this.bookings.filter(b => b.id !== booking.id);
        this.messageService.add({
          severity: 'success',
          summary: 'Successful',
          detail: 'Booking Deleted',
          life: 3000
        });
      }
    });
  }

  addBooking() {
    if (this.bookingForm.valid) {
      const formValue = this.bookingForm.value;
      if (this.editMode && this.selectedBooking) {
        // Update existing booking
        const index = this.bookings.findIndex(b => b.id === this.selectedBooking!.id);
        if (index !== -1) {
          this.bookings[index] = { ...this.selectedBooking, ...formValue };
          this.messageService.add({
            severity: 'success',
            summary: 'Successful',
            detail: 'Booking Updated',
            life: 3000
          });
        }
      } else {
        // Add new booking
        const newBooking: Booking = {
          id: this.bookings.length + 1,
          ...formValue
        };
        this.bookings.push(newBooking);
        this.messageService.add({
          severity: 'success',
          summary: 'Successful',
          detail: 'Booking Created',
          life: 3000
        });
      }
      this.bookingDialog = false;
      this.bookingForm.reset();
    }
  }

  onPickupLocationSelect(place: any) {
    // This method will be implemented when we integrate Google Maps
    // It will handle the selection of pickup location from Google Places autocomplete
  }

  onDestinationSelect(place: any) {
    // This method will be implemented when we integrate Google Maps
    // It will handle the selection of destination from Google Places autocomplete
  }
  downloadBooking(booking: Booking) {
    window.open(`${baseURL}/pdf/invoice/${booking.id}`, '_blank');
  }

  cloneBooking(booking: Booking) {
    // Navigate to booking form with the booking ID and clone flag
    this.router.navigate(['/booking-form'], {
      queryParams: { 
        id: booking.id,
        clone: true 
      }
    });
  }

  getUtcScheduledDateTime(booking: Booking): string {
    return booking.scheduledDateTime ? formatUtcDate(booking.scheduledDateTime) : '';
  }
}
