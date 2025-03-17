/* eslint-disable @angular-eslint/prefer-standalone */
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';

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
}

@Component({
  selector: 'app-booking',
  standalone: false,
  templateUrl: './booking.component.html',
  styleUrl: './booking.component.css'
})
export class BookingComponent implements OnInit {
  bookings: Booking[] = [
    {
      id: 1,
      customerName: 'Mashood Altaf',
      vehicleType: 'Sedan',
      features: ['Wi-Fi', 'Mini-Bar'],
      tripType: 'Single Trip',
      hasChild: true,
      childSeat: true,
      luggageDetails: '2 Large, 1 Small',
      pickupLocation: 'Airport Terminal 1',
      pickupLatLng: { lat: 40.7128, lng: -74.0060 },
      destination: 'Downtown Hotel',
      destinationLatLng: { lat: 40.7614, lng: -73.9776 },
      scheduledDateTime: new Date('2024-03-20T10:00:00')
    }
  ];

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
    private messageService: MessageService
  ) {
    this.bookingForm = this.createForm();
  }

  ngOnInit() {
    this.initializeLocationAutocomplete();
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
    this.editMode = true;
    this.selectedBooking = booking;
    this.bookingForm.patchValue({
      ...booking,
      scheduledDateTime: new Date(booking.scheduledDateTime)
    });
    this.bookingDialog = true;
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
}
