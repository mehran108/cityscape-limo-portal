import { Component } from '@angular/core';

@Component({
  selector: 'app-booking-form',
  standalone: false,
  templateUrl: './booking-form.component.html',
  styleUrl: './booking-form.component.css'
})
export class BookingFormComponent {
  activeIndex: number = 0;
  minDate: Date = new Date();
  
  // Form data
  scheduledDate: Date | null = null;
  scheduledTime: Date | null = null;
  selectedVehicleType: string = '';
  selectedFeatures: string[] = [];
  selectedTripType: string = '';
  hasChild: boolean = false;
  childSeat: boolean = false;
  luggageDetails: string = '';
  pickupLocation: string = '';
  destination: string = '';

  // Options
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

  items: any[] = [
    {
      label: 'Trip Details',
      icon: 'pi pi-map-marker'
    },
    {
      label: 'Select Vehicle',
      icon: 'pi pi-car'
    },
    {
      label: 'Add Preferences',
      icon: 'pi pi-sliders-h'
    },
    {
      label: 'Summary',
      icon: 'pi pi-credit-card'
    }
  ];

  constructor() {}

  nextStep(): void {
    if (this.activeIndex < this.items.length - 1) {
      this.activeIndex++;
    }
  }

  previousStep(): void {
    if (this.activeIndex > 0) {
      this.activeIndex--;
    }
  }

  onPickupLocationSelected(event: any): void {
    console.log('Pickup location selected:', event);
    this.pickupLocation = event.location || event;
  }

  onDestinationSelected(event: any): void {
    console.log('Destination selected:', event);
    this.destination = event.location || event;
  }

  onSubmit(): void {
    // Combine date and time
    const scheduledDateTime = new Date();
    if (this.scheduledDate && this.scheduledTime) {
      scheduledDateTime.setFullYear(this.scheduledDate.getFullYear());
      scheduledDateTime.setMonth(this.scheduledDate.getMonth());
      scheduledDateTime.setDate(this.scheduledDate.getDate());
      scheduledDateTime.setHours(this.scheduledTime.getHours());
      scheduledDateTime.setMinutes(this.scheduledTime.getMinutes());
    }

    // Handle form submission
    console.log('Form submitted:', {
      scheduledDateTime,
      selectedVehicleType: this.selectedVehicleType,
      selectedFeatures: this.selectedFeatures,
      selectedTripType: this.selectedTripType,
      hasChild: this.hasChild,
      childSeat: this.childSeat,
      luggageDetails: this.luggageDetails,
      pickupLocation: this.pickupLocation,
      destination: this.destination
    });
  }
} 