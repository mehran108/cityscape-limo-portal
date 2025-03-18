import { Component, Output, EventEmitter, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { ConfirmationService, MessageService } from 'primeng/api';

@Component({
  selector: 'app-booking-form',
  standalone: false,
  templateUrl: './booking-form.component.html',
  styleUrl: './booking-form.component.css',
  providers: [ConfirmationService, MessageService]
})
export class BookingFormComponent implements OnInit {
  @Output() bookingSubmitted = new EventEmitter<any>();
  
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

  // Customer details
  customers: any[] = [];
  selectedCustomer: any = null;
  customerName: string = '';
  customerEmail: string = '';
  customerPhone: string = '';
  customerAddress: string = '';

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
      label: 'Customer Details',
      icon: 'pi pi-user'
    },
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

  constructor(
    private http: HttpClient,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.loadCustomers();
  }

  loadCustomers() {
    this.http.get(environment.AppCustomer).subscribe({
      next: (customers: any) => {
        this.customers = customers.map((customer: any) => ({
          label: customer.name,
          value: customer
        }));
      },
      error: (error) => {
        console.error('Error loading customers:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load customers'
        });
      }
    });
  }

  onCustomerSelect(event: any) {
    if (event.value) {
      this.selectedCustomer = event.value;
      // Pre-fill the form fields with selected customer data
      this.customerName = event.value.name || '';
      this.customerEmail = event.value.email || '';
      this.customerPhone = event.value.phone || '';
      this.customerAddress = event.value.address || '';
    } else {
      // Clear form when no customer is selected
      this.selectedCustomer = null;
      this.customerName = '';
      this.customerEmail = '';
      this.customerPhone = '';
      this.customerAddress = '';
    }
  }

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
    if (event && event.display_name) {
      this.pickupLocation = event.display_name;
    }
  }

  onDestinationSelected(event: any): void {
    console.log('Destination selected:', event);
    if (event && event.display_name) {
      this.destination = event.display_name;
    }
  }

  onSubmit(): void {
    // Validate required fields
    if (!this.validateRequiredFields()) {
      return;
    }

    // Combine date and time
    const scheduledDateTime = new Date();
    if (this.scheduledDate && this.scheduledTime) {
      scheduledDateTime.setFullYear(this.scheduledDate.getFullYear());
      scheduledDateTime.setMonth(this.scheduledDate.getMonth());
      scheduledDateTime.setDate(this.scheduledDate.getDate());
      scheduledDateTime.setHours(this.scheduledTime.getHours());
      scheduledDateTime.setMinutes(this.scheduledTime.getMinutes());
    }

    // Show confirmation dialog
    this.confirmationService.confirm({
      message: 'Are you sure you want to confirm this booking?',
      header: 'Confirm Booking',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.submitBooking(scheduledDateTime);
      },
      reject: () => {
        this.messageService.add({
          severity: 'info',
          summary: 'Cancelled',
          detail: 'Booking confirmation cancelled'
        });
      }
    });
  }

  private validateRequiredFields(): boolean {
    const requiredFields = [
      { field: this.pickupLocation, name: 'Pickup Location' },
      { field: this.destination, name: 'Destination' },
      { field: this.scheduledDate, name: 'Date' },
      { field: this.scheduledTime, name: 'Time' },
      { field: this.selectedVehicleType, name: 'Vehicle Type' },
      { field: this.selectedTripType, name: 'Trip Type' },
      { field: this.customerName, name: 'Customer Name' },
      { field: this.customerEmail, name: 'Customer Email' },
      { field: this.customerPhone, name: 'Customer Phone' }
    ];

    const missingFields = requiredFields.filter(field => !field.field);
    if (missingFields.length > 0) {
      this.messageService.add({
        severity: 'error',
        summary: 'Validation Error',
        detail: `Please fill in the following required fields: ${missingFields.map(f => f.name).join(', ')}`
      });
      return false;
    }
    return true;
  }

  private submitBooking(scheduledDateTime: Date): void {
    // Create or update customer data
    const customerData = {
      name: this.customerName,
      email: this.customerEmail,
      phone: this.customerPhone
    };

    console.log('Submitting customer data:', customerData);

    // If we have a selected customer, update them, otherwise create new
    const customerEndpoint = this.selectedCustomer 
      ? `${environment.AppCustomer}/${this.selectedCustomer.id}`
      : environment.AppCustomer;
    
    const customerMethod = this.selectedCustomer ? 'put' : 'post';

    this.http[customerMethod](customerEndpoint, customerData)
      .subscribe({
        next: (customerResponse: any) => {
          console.log('Customer created/updated:', customerResponse);
          
          // After customer is created/updated, create the booking with customer ID
          const bookingData = {
            pickupLocation: this.pickupLocation,
            destination: this.destination,
            scheduledDate: this.scheduledDate,
            scheduledTime: this.scheduledTime,
            vehicleType: this.selectedVehicleType,
            tripType: this.selectedTripType,
            vehicleAddons: this.selectedFeatures.join(', '),
            isChildPresent: this.hasChild,
            extraChildSeat: this.childSeat,
            luggageDetails: this.luggageDetails,
            customer: { id: customerResponse.id } // Properly format the customer object
          };

          console.log('Creating booking with data:', bookingData);

          // Create booking with customer ID
          this.http.post(environment.AppBooking, bookingData)
            .subscribe({
              next: (response: any) => {
                console.log('Booking created successfully:', response);
                
                // Show success message with email confirmation
                this.messageService.add({
                  severity: 'success',
                  summary: 'Success',
                  detail: `Booking confirmed successfully! A confirmation email has been sent to ${customerResponse.email}`
                });

                // Show confirmation dialog with email message
                this.confirmationService.confirm({
                  message: `Booking confirmed successfully! A confirmation email has been sent to ${customerResponse.email}`,
                  header: 'Booking Confirmed',
                  icon: 'pi pi-check-circle',
                  acceptLabel: 'OK',
                  rejectVisible: false
                });

                // Reset form and reload customers
                this.resetForm();
                this.loadCustomers();
                this.bookingSubmitted.emit(response);
              },
              error: (error) => {
                console.error('Error submitting booking:', error);
                this.messageService.add({
                  severity: 'error',
                  summary: 'Error',
                  detail: 'Failed to confirm booking. Please try again.'
                });
              }
            });
        },
        error: (error) => {
          console.error('Error creating/updating customer:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to create/update customer. Please try again.'
          });
        }
      });
  }

  private resetForm(): void {
    this.selectedCustomer = null;
    this.customerName = '';
    this.customerEmail = '';
    this.customerPhone = '';
    this.pickupLocation = '';
    this.destination = '';
    this.scheduledDate = null;
    this.scheduledTime = null;
    this.selectedVehicleType = '';
    this.selectedFeatures = [];
    this.selectedTripType = '';
    this.hasChild = false;
    this.childSeat = false;
    this.luggageDetails = '';
    this.activeIndex = 0;
  }

  // Add method to load booking data for editing
  loadBookingForEdit(bookingId: number) {
    this.http.get(`${environment.AppBooking}/${bookingId}`).subscribe({
      next: (booking: any) => {
        // Set customer details
        this.selectedCustomer = booking.customer;
        this.customerName = booking.customer.name;
        this.customerEmail = booking.customer.email;
        this.customerPhone = booking.customer.phone;

        // Set booking details
        this.pickupLocation = booking.pickupLocation;
        this.destination = booking.destination;
        this.scheduledDate = new Date(booking.scheduledDate);
        this.scheduledTime = new Date(booking.scheduledTime);
        this.selectedVehicleType = booking.vehicleType;
        this.selectedTripType = booking.tripType;
        this.selectedFeatures = booking.vehicleAddons.split(', ').filter(Boolean);
        this.hasChild = booking.isChildPresent;
        this.childSeat = booking.extraChildSeat;
        this.luggageDetails = booking.luggageDetails;

        // Set active step to summary
        this.activeIndex = this.items.length - 1;
      },
      error: (error) => {
        console.error('Error loading booking:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load booking details'
        });
      }
    });
  }
} 