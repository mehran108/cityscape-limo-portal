/* eslint-disable @angular-eslint/prefer-standalone */
import { Component, Output, EventEmitter, OnInit, } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { ConfirmationService, MessageService, MenuItem } from 'primeng/api';
import { ActivatedRoute, Router } from '@angular/router';
import { PaymentService } from '../../../../../services/payment.service';
import { ApiService } from '../../../../../services/api.service';
import { BookingDataService } from '../../../../../services/booking-data.service';
import { formatUtcDate, formatLocalDate, convertUtcToLocal } from 'apps/frontend/src/utils/date-utils';
import moment from 'moment';

@Component({
  selector: 'app-booking-form',
  standalone: false,
  templateUrl: './booking-form.component.html',
  styleUrls: ['./booking-form.component.scss'],
  providers: [ConfirmationService, MessageService]
})
export class BookingFormComponent implements OnInit {
  @Output() bookingSubmitted = new EventEmitter<any>();
 

  activeIndex = 0;
  minDate: Date = new Date();
  editMode = false;
  bookingId = 0;
  isLoading = false;
  
  // Form data
  scheduledDate: string | '' = '';
  scheduledDateUTC: Date | null = null;
  scheduledTime: Date | null = null;
  selectedVehicleType = '';
  selectedFeatures = [];
  selectedTripType = '';
  hasChild = false;
  childSeat = false;
  luggageDetails = '';
  extrasDetails = '';
  pickupLocation = '';
  destination = '';
  flightNo = '';
  noOfHours= 0;
  noOfPassengers = 1;
  noOfLuggages = 0;

  // Customer details
  customers: any[] = [];
  selectedCustomer: any = null;
  customerName = '';
  customerEmail = '';
  customerPhone = '';
  customerAddress = '';
  isPaid = false;
  // Options
  vehicleTypes: any[] = [
    { label: 'Economy Sedan', value: 'Economy Sedan' },
    { label: 'Luxury Sedan', value: 'Luxury Sedan' },
    { label: 'Mid-Size Suv', value: 'Mid-Size Suv' },
    { label: 'Full-Size Suv', value: 'Full-Size Suv' },
    { label: 'Premium Suv', value: 'Premium Suv' },
    { label: 'Sprinter Van', value: 'Sprinter Van' },
    { label: 'Stretch Limo', value: 'Stretch Limo' },
    { label: 'Bus', value: 'Bus' },
  ];

  vehicleFeatures: any[] = [
    { label: 'Wi-Fi', value: 'Wi-Fi' },
    { label: 'Mini-Bar', value: 'Mini-Bar' },
    { label: 'Entertainment System', value: 'Entertainment System' },
    // { label: 'Premium Sound System', value: 'Premium Sound System' },
    // { label: 'Leather Seats', value: 'Leather Seats' }
  ];

  tripTypes: any[] = [
    { label: 'One Way Trip', value: 'One Way Trip' },
    { label: 'Round Trip', value: 'Round Trip' }
  ];

  items: MenuItem[] = [
    { label: 'Customer Details' },
    { label: 'Trip Details' },
    { label: 'Select Vehicle' },
    { label: 'Add Preferences' },
    { label: 'Price Details' },
    { label: 'Summary' }
  ];

  showPaymentDialog = false;
  bookingData: any = null;
  bookingLink = '';

  isPaymentMode = false;
 

  // Add price details fields
  basePrice: number = 0;
  tolls: number = 0;
  gratuity: number=0;
  administrativeCharges: number = 0;
  extras: number = 0;
  discount: number = 0;
  subtotalPrice: number = 0;
  discountAmount: number = 0;
  totalPrice: number = 0;
   
  steps = [
    { number: 1, title: 'Customer Information', isActive: true, isCompleted: false },
    { number: 2, title: 'Trip Details', isActive: false, isCompleted: false },
    { number: 3, title: 'Select Vehicle', isActive: false, isCompleted: false },
    { number: 4, title: 'Add Preferences', isActive: false, isCompleted: false },
    { number: 5, title: 'Price Details', isActive: false, isCompleted: false },
    { number: 6, title: 'Summary', isActive: false, isCompleted: false }
  ];

  // Add the missing properties
  existingCustomers: any[] = [];
  bookingForm = {
    customerName: '',
    email: '',
    phone: ''
  };

  isCloneMode = false;

  constructor(
    private http: HttpClient,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private route: ActivatedRoute,
    private router: Router,
    private paymentService: PaymentService,
    private bookingDataService: BookingDataService
  ) {}

  ngOnInit() {
    this.loadCustomers();
    
    // Check for booking ID and activeIndex in query params
    this.route.queryParams.subscribe(params => {
      if (params['id']) {
        this.bookingId = +params['id'];
        this.editMode = true;
        this.isCloneMode = params['clone'] === 'true';
        this.loadBookingData(this.bookingId);
      }
      
      // Set active index if provided in URL
      if (params['activeIndex']) {
        const index = parseInt(params['activeIndex']);
        if (!this.bookingId) {
          this.activeIndex = index;
        }
        if (index === 4) {
          this.isPaymentMode = true;
        }
      }

      // Handle payment success
      // if (params['payment'] === 'true' && params['status'] === 'confirmed') {
      //   this.handlePaymentSuccess();
      // }
    });
  }

  
  

  loadCustomers() {
    this.http.get(environment.AppCustomer).subscribe({
      next: (customers: any) => {
        this.existingCustomers = customers.map((customer: any) => ({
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
      // Update both bookingForm and individual fields
      this.bookingForm = {
        customerName: event.value.name || '',
        email: event.value.email || '',
        phone: event.value.phone || ''
      };
      this.customerName = event.value.name || '';
      this.customerEmail = event.value.email || '';
      this.customerPhone = event.value.phone || '';
      this.customerAddress = event.value.address || '';
    } else {
      // Clear both bookingForm and individual fields
      this.selectedCustomer = null;
      this.bookingForm = {
        customerName: '',
        email: '',
        phone: ''
      };
      this.customerName = '';
      this.customerEmail = '';
      this.customerPhone = '';
      this.customerAddress = '';
    }
  }

  // // Add phone number validation method
  // onPhoneInput(event: any): void {
  //   // Remove any non-numeric characters
  //   const phoneNumber = event.target.value.replace(/\D/g, '');
  //   // Update the input value with only numbers
  //   event.target.value = phoneNumber;
  //   this.customerPhone = phoneNumber;
  // }

  // Update the validateCustomerDetails method
  // private validateCustomerDetails(): boolean {
  //   if (!this.customerName || !this.customerEmail || !this.customerPhone) {
  //     this.messageService.add({
  //       severity: 'error',
  //       summary: 'Validation Error',
  //       detail: 'Please fill in all required customer details'
  //     });
  //     return false;
  //   }

  //   // Add email validation
  //   const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  //   if (!emailPattern.test(this.customerEmail)) {
  //     this.messageService.add({
  //       severity: 'error',
  //       summary: 'Validation Error',
  //       detail: 'Please enter a valid email address (e.g. example@gmail.com)'
  //     });
  //     return false;
  //   }

  //   // Add phone number validation
  //   if (!/^\d+$/.test(this.customerPhone)) {
  //     this.messageService.add({
  //       severity: 'error',
  //       summary: 'Validation Error',
  //       detail: 'Phone number must contain only numbers'
  //     });
  //     return false;
  //   }

  //   return true;
  // }

  // Add method for email validation in template
  isValidEmail(email: string): boolean {
    if (!email) return true; // Don't show error if empty
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailPattern.test(email);
  }

  // isValidPhone(phone: string): boolean {
  //   if (!phone) return true; // Don't show error if empty
  //   return /^\d+$/.test(phone);
  // }

  // private validateTripDetails(): boolean {
  //   if (!this.pickupLocation || !this.destination || !this.scheduledDateUTC) {
  //     this.messageService.add({
  //       severity: 'error',
  //       summary: 'Validation Error',
  //       detail: 'Please fill in all required trip details'
  //     });
  //     return false;
  //   }
  //   return true;
  // }

  // private validateVehicleSelection(): boolean {
  //   if (!this.selectedVehicleType) {
  //     this.messageService.add({
  //       severity: 'error',
  //       summary: 'Validation Error',
  //       detail: 'Please select a vehicle type'
  //     });
  //     return false;
  //   }
  //   return true;
  // }

  // private validatePreferences(): boolean {
  //   if (!this.selectedTripType) {
  //     this.messageService.add({
  //       severity: 'error',
  //       summary: 'Validation Error',
  //       detail: 'Please select a trip type'
  //     });
  //     return false;
  //   }
  //   return true;
  // }

  calculateTotalPrice(): void {
    // Calculate subtotal
    this.subtotalPrice = (this.basePrice || 0) + 
                        (this.tolls || 0) + 
                        (this.gratuity || 0) +
                        (this.administrativeCharges || 0) + 
                        (this.extras || 0);

    // Set discount amount
    this.discountAmount = this.discount || 0;

    // Calculate final total
    this.totalPrice = this.subtotalPrice - this.discountAmount;

    // Ensure total is never negative
    if (this.totalPrice < 0) {
      this.totalPrice = 0;
    }
  }

  onPriceFieldChange(): void {
    this.calculateTotalPrice();
  }

  private validatePriceDetails(): boolean {
    if (this.basePrice < 0 || this.tolls < 0 || this.gratuity <0 ||
        this.administrativeCharges < 0 || this.extras < 0) {
      this.messageService.add({
        severity: 'error',
        summary: 'Validation Error',
        detail: 'Prices cannot be negative'
      });
      return false;
    }
    return true;
  }

  nextStep(): void {
    let canProceed = true;

    // Validate based on current step
    // switch (this.activeIndex) {
    //   case 0:
    //     canProceed = this.validateCustomerDetails();
    //     break;
    //   case 1:
    //     canProceed = this.validateTripDetails();
    //     break;
    //   case 2:
    //     canProceed = this.validateVehicleSelection();
    //     break;
    //   case 3:
    //     canProceed = this.validatePreferences();
    //     break;
    //   case 4:
    //     canProceed = this.validatePriceDetails();
    //     break;
    // }

    // Only proceed if validation passes
    if (canProceed && this.activeIndex < this.steps.length - 1) {
      this.steps[this.activeIndex].isActive = false;
      this.steps[this.activeIndex].isCompleted = true;
      this.activeIndex++;
      this.steps[this.activeIndex].isActive = true;
    }
  }

  previousStep(): void {
    if (this.activeIndex > 0) {
      this.steps[this.activeIndex].isActive = false;
      this.activeIndex--;
      this.steps[this.activeIndex].isActive = true;
      this.steps[this.activeIndex].isCompleted = false;
    }
  }

  goToStep(index: number): void {
    // Only allow going to completed steps or the next available step
    if (index < this.activeIndex || index === this.activeIndex || index === this.activeIndex + 1) {
      this.steps[this.activeIndex].isActive = false;
      this.activeIndex = index;
      this.steps[this.activeIndex].isActive = true;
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

  onFlightNoChange(flightNo: string): void {
    this.flightNo = flightNo;
  }
  noOfHoursChange(hours: number): void {
    this.noOfHours = hours;
  }
  onSubmit(): void {
    // Validate required fields
    // if (!this.validateRequiredFields()) {
    //   this.messageService.add({
    //     severity: 'error',
    //     summary: 'Validation Error',
    //     detail: 'Please fill in all required fields before submitting.'
    //   });
    //   return;
    // }


    // Show confirmation dialog with appropriate message for edit mode
    this.confirmationService.confirm({
      message: `Are you sure you want to ${this.editMode ? 'update' : 'confirm'} this booking?`,
      header: `${this.editMode ? 'Update' : 'Confirm'} Booking`,
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.submitBooking(this.scheduledDateUTC);
      },
      reject: () => {
        this.messageService.add({
          severity: 'info',
          summary: 'Cancelled',
          detail: `Booking ${this.editMode ? 'update' : 'confirmation'} cancelled`
        });
      }
    });
  }

  // private validateRequiredFields(): boolean {
  //   const requiredFields = [
  //     { field: this.pickupLocation, name: 'Pickup Location' },
  //     { field: this.destination, name: 'Destination' },
  //     { field: this.scheduledDateUTC, name: 'Date' },
  //     { field: this.selectedVehicleType, name: 'Vehicle Type' },
  //     { field: this.selectedTripType, name: 'Trip Type' },
  //     { field: this.customerName, name: 'Customer Name' },
  //     { field: this.customerEmail, name: 'Customer Email' },
  //     { field: this.customerPhone, name: 'Customer Phone' }
  //   ];

  //   const missingFields = requiredFields.filter(field => !field.field);
  //   if (missingFields.length > 0) {
  //     this.messageService.add({
  //       severity: 'error',
  //       summary: 'Validation Error',
  //       detail: `Please fill in the following required fields: ${missingFields.map(f => f.name).join(', ')}`
  //     });
  //     return false;
  //   }
  //   return true;
  // }

  private submitBooking(scheduledDateTime: any): void {
    this.isLoading = true;
    
    const customerData = {
      name: this.customerName,
      email: this.customerEmail,
      phone: this.customerPhone
    };

    const customerEndpoint = this.selectedCustomer 
      ? `${environment.AppCustomer}/${this.selectedCustomer.id}`
      : environment.AppCustomer;
    
    const customerMethod = this.selectedCustomer ? 'put' : 'post';

    this.http[customerMethod](customerEndpoint, customerData)
      .subscribe({
        next: (customerResponse: any) => {
          const bookingData: any = {
            pickupLocation: this.pickupLocation,
            destination: this.destination,
            flightNo: this.flightNo,
            noOfHours: this.noOfHours,
             scheduledDate: moment(scheduledDateTime).format('YYYY-MM-DD HH:mm:ss'),
            // scheduledDateUTC: moment(scheduledDateTime).format('YYYY-MM-DD HH:mm:ss'),
            // scheduledTime: moment.utc(scheduledDateTime).format('HH:mm:ss'),
            vehicleType: this.selectedVehicleType,
            tripType: this.selectedTripType,
            vehicleAddons: this.selectedFeatures.join(', '),
            isChildPresent: Boolean(this.hasChild),
            extraChildSeat: Boolean(this.childSeat),
            luggageDetails: this.luggageDetails,
            passengerCount: this.noOfPassengers,
            luggageCount: this.noOfLuggages,
            basePrice: this.basePrice || 0,
            tolls: this.tolls || 0,
            gratuity: this.gratuity || 0,
            administrativeCharges: this.administrativeCharges || 0,
            extras: this.extras || 0,
            discount: this.discount || 0,
            totalPrice: this.totalPrice || 0,
            extrasDetails: this.extrasDetails,
            status: 'Booked', // Set initial status as Booked
            isPaid: false, // Set initial payment status
            customer: { 
              id: customerResponse.id,
              name: this.customerName,
              email: this.customerEmail,
              phone: this.customerPhone
            }
          };
         
          // Add bookingId only for create flow, not for update
          if (!this.editMode) {
            bookingData.bookingId = this.bookingId || null;
          }

          // Set the booking data in the service
          this.bookingDataService.setBookingData(bookingData);

          // Determine if we're creating or updating a booking
          const bookingEndpoint = this.editMode && this.bookingId
            ? `${environment.AppBooking}/${this.bookingId}`
            : environment.AppBooking;
          
          const bookingMethod = this.editMode ? 'put' : 'post';

          this.http[bookingMethod](bookingEndpoint, bookingData)
            .subscribe({
              next: (response: any) => {
                // Update the booking ID in the booking data after successful creation/update
                const updatedBookingData = {
                  ...bookingData,
                  bookingId: response.id,
                  customer: {
                    ...bookingData.customer,
                    id: response.customer?.id || customerResponse.id
                  }
                };
                this.bookingDataService.setBookingData(updatedBookingData);

                // Show appropriate message based on whether it's a clone or new booking
                const message = this.isCloneMode 
                  ? `Booking cloned successfully! A confirmation email has been sent to ${this.customerEmail}`
                  : `Booking ${this.editMode ? 'updated' : 'confirmed'} successfully! A confirmation email has been sent to ${this.customerEmail}`;

                this.confirmationService.confirm({
                  message: message,
                  header: 'Booking Confirmed',
                  icon: 'pi pi-check-circle',
                  acceptLabel: 'Back',
                  rejectVisible: false,
                  accept: () => {
                    this.router.navigate(['/bookings']);
                  }
                });

                this.isLoading = false;
              },
              error: (error) => {
                console.error('Error submitting booking:', error);
                this.messageService.add({
                  severity: 'error',
                  summary: 'Error',
                  detail: 'Failed to submit booking. Please try again.'
                });
                this.isLoading = false;
              }
            });
        },
        error: (error) => {
          console.error('Error with customer:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to process customer data. Please try again.'
          });
          this.isLoading = false;
        }
      });
  }

  loadBookingData(id: number) {
    this.isLoading = true;
    this.http.get(`${environment.AppBooking}/${id}`).subscribe({
      next: (booking: any) => {
        console.log('Raw booking data:', booking);
        
        this.isPaid = booking.isPaid;
        this.selectedCustomer = booking.customer;
        this.customerName = booking.customer.name;
        this.customerEmail = booking.customer.email;
        this.customerPhone = booking.customer.phone;

        this.pickupLocation = booking.pickupLocation;
        this.destination = booking.destination;
        this.flightNo = booking.flightNo;
        this.noOfHours = booking.noOfHours || 0;
        // Convert UTC dates to local time
        // this.scheduledDate = moment.utc(booking.scheduledDate).toDate();
        this.scheduledDate = booking.scheduledDate.toString();
        this.scheduledDateUTC = moment(booking.scheduledDate).toDate();
        this.scheduledTime = booking.scheduledTime;
        this.selectedVehicleType = booking.vehicleType;
        this.selectedTripType = booking.tripType;
        this.selectedFeatures = booking.vehicleAddons ? booking.vehicleAddons.split(', ').filter(Boolean) : [];
        this.hasChild = Boolean(booking.isChildPresent);
        this.childSeat = Boolean(booking.extraChildSeat);
        this.luggageDetails = booking.luggageDetails;
        this.noOfPassengers = booking.passengerCount || 1;
        this.noOfLuggages = booking.luggageCount || 0;
        this.extrasDetails = booking.extrasDetails;

        console.log('Scheduled Date:', booking.scheduledDate);
        console.log('Scheduled Date UTC:', moment.utc(booking.scheduledDate, 'YYYY-MM-DD HH:mm:ss').toDate());
        
        // Load price-related fields
        this.basePrice = Number(booking.basePrice) || 0;
        this.tolls = Number(booking.tolls) || 0;
        this.gratuity = Number(booking.gratuity) || 0;
        this.administrativeCharges = Number(booking.administrativeCharges) || 0;
        this.extras = Number(booking.extras) || 0;
        this.discount = Number(booking.discount) || 0;

        // Calculate initial total
        this.calculateTotalPrice();

        // If in clone mode, reset the booking ID and edit mode
        if (this.isCloneMode) {
          this.bookingId = 0;
          this.editMode = false;
          this.messageService.add({
            severity: 'info',
            summary: 'Cloning Booking',
            detail: 'You are creating a new booking based on an existing one. Please review and modify the details as needed.'
          });
        }

        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading booking:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load booking data'
        });
        this.isLoading = false;
      }
    });
  }

  getFormattedDateTime(): string {
    if (this.scheduledDateUTC) {
      console.log('Scheduled Date1:', this.scheduledDateUTC);
      return moment(this.scheduledDateUTC).format('YYYY-MM-DD HH:mm');
    }
    return '';
  }

  
 

 
  
} 