/* eslint-disable @angular-eslint/prefer-standalone */
import { Component, Output, EventEmitter, OnInit, } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ActivatedRoute, Router } from '@angular/router';
import { PaymentService } from '../../../../../services/payment.service';
import { ApiService } from '../../../../../services/api.service';


@Component({
  selector: 'app-booking-form',
  standalone: false,
  templateUrl: './booking-form.component.html',
  styleUrl: './booking-form.component.css',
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
  scheduledDate: Date | null = null;
  scheduledTime: Date | null = null;
  selectedVehicleType = '';
  selectedFeatures = [];
  selectedTripType = '';
  hasChild = false;
  childSeat = false;
  luggageDetails = '';
  pickupLocation = '';
  destination = '';
  flightNo = '';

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
    { label: 'Sedan', value: 'Sedan' },
    { label: 'SUV', value: 'SUV' },
    { label: 'Stretch Limo', value: 'Stretch Limo' },
    { label: 'Van', value: 'Van' }
  ];

  vehicleFeatures: any[] = [
    { label: 'Wi-Fi', value: 'Wi-Fi' },
    { label: 'Mini-Bar', value: 'Mini-Bar' },
    { label: 'Entertainment System', value: 'Entertainment System' },
    // { label: 'Premium Sound System', value: 'Premium Sound System' },
    // { label: 'Leather Seats', value: 'Leather Seats' }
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
      label: 'Price Details',
      icon: 'pi pi-dollar'
    },
    {
      label: 'Summary',
      icon: 'pi pi-credit-card'
    }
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
   
  constructor(
    private http: HttpClient,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private route: ActivatedRoute,
    private router: Router,
    private paymentService: PaymentService
  ) {}

  ngOnInit() {
    this.loadCustomers();
    
    // Check for booking ID and activeIndex in query params
    this.route.queryParams.subscribe(params => {
      if (params['id']) {
        this.bookingId = parseInt(params['id']);
        this.editMode = true;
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
      if (params['payment'] === 'true' && params['status'] === 'confirmed') {
        this.handlePaymentSuccess();
      }
    });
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

  // // Add phone number validation method
  // onPhoneInput(event: any): void {
  //   // Remove any non-numeric characters
  //   const phoneNumber = event.target.value.replace(/\D/g, '');
  //   // Update the input value with only numbers
  //   event.target.value = phoneNumber;
  //   this.customerPhone = phoneNumber;
  // }

  // Update the validateCustomerDetails method
  private validateCustomerDetails(): boolean {
    if (!this.customerName || !this.customerEmail || !this.customerPhone) {
      this.messageService.add({
        severity: 'error',
        summary: 'Validation Error',
        detail: 'Please fill in all required customer details'
      });
      return false;
    }

    // Add phone number validation
    if (!/^\d+$/.test(this.customerPhone)) {
      this.messageService.add({
        severity: 'error',
        summary: 'Validation Error',
        detail: 'Phone number must contain only numbers'
      });
      return false;
    }

    return true;
  }

  private validateTripDetails(): boolean {
    if (!this.pickupLocation || !this.destination || !this.scheduledDate || !this.scheduledTime) {
      this.messageService.add({
        severity: 'error',
        summary: 'Validation Error',
        detail: 'Please fill in all required trip details'
      });
      return false;
    }
    return true;
  }

  private validateVehicleSelection(): boolean {
    if (!this.selectedVehicleType) {
      this.messageService.add({
        severity: 'error',
        summary: 'Validation Error',
        detail: 'Please select a vehicle type'
      });
      return false;
    }
    return true;
  }

  private validatePreferences(): boolean {
    if (!this.selectedTripType) {
      this.messageService.add({
        severity: 'error',
        summary: 'Validation Error',
        detail: 'Please select a trip type'
      });
      return false;
    }
    return true;
  }

  calculateTotalPrice(): void {
    // Calculate subtotal
    this.subtotalPrice = (this.basePrice || 0) + 
                        (this.tolls || 0) + (this.gratuity || 0) +
                        (this.administrativeCharges || 0) + 
                        (this.extras || 0);

    // Set discount amount directly (not as percentage)
    this.discountAmount = this.discount || 0;

    // Calculate final total by subtracting discount amount
    this.totalPrice = this.subtotalPrice - this.discountAmount;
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
    switch (this.activeIndex) {
      case 0:
        canProceed = this.validateCustomerDetails();
        break;
      case 1:
        canProceed = this.validateTripDetails();
        break;
      case 2:
        canProceed = this.validateVehicleSelection();
        break;
      case 3:
        canProceed = this.validatePreferences();
        break;
      case 4:
        canProceed = this.validatePriceDetails();
        break;
    }

    // Only proceed if validation passes
    if (canProceed && this.activeIndex < this.items.length - 1) {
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

  onFlightNoChange(flightNo: string): void {
    console.log('Booking form received flight number:', flightNo); // Add debug log
    this.flightNo = flightNo;
  }

  onSubmit(): void {
    // Validate required fields
    if (!this.validateRequiredFields()) {
      this.messageService.add({
        severity: 'error',
        summary: 'Validation Error',
        detail: 'Please fill in all required fields before submitting.'
      });
      return;
    }

    // Combine date and time
    let scheduledDateTime = new Date();
    if (this.scheduledDate && this.scheduledTime) {
      scheduledDateTime = new Date(this.scheduledDate);
      scheduledDateTime.setHours(this.scheduledTime.getHours());
      scheduledDateTime.setMinutes(this.scheduledTime.getMinutes());
      scheduledDateTime.setSeconds(0);
      scheduledDateTime.setMilliseconds(0);
    }

    // Show confirmation dialog with appropriate message for edit mode
    this.confirmationService.confirm({
      message: `Are you sure you want to ${this.editMode ? 'update' : 'confirm'} this booking?`,
      header: `${this.editMode ? 'Update' : 'Confirm'} Booking`,
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.submitBooking(scheduledDateTime);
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
      if (!this.editMode) {
        this.messageService.add({
          severity: 'error',
          summary: 'Validation Error',
          detail: `Please fill in the following required fields: ${missingFields.map(f => f.name).join(', ')}`
        });
      }
      return false;
    }
    return true;
  }

  private submitBooking(scheduledDateTime: Date): void {
    this.isLoading = true; // Show loading spinner at the start
    
    // Create or update customer data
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
          // Debug logs before creating booking data
          console.log('Submitting booking with hasChild:', this.hasChild);
          console.log('Submitting booking with childSeat:', this.childSeat);

          // Create booking data
          const bookingData = {
            pickupLocation: this.pickupLocation,
            destination: this.destination,
            flightNo: this.flightNo,
            scheduledDate: scheduledDateTime,
            scheduledTime: scheduledDateTime,
            vehicleType: this.selectedVehicleType,
            tripType: this.selectedTripType,
            vehicleAddons: this.selectedFeatures.join(', '),
            isChildPresent: Boolean(this.hasChild),
            extraChildSeat: Boolean(this.childSeat),
            luggageDetails: this.luggageDetails,
            basePrice: this.basePrice || 0,
            tolls: this.tolls || 0,
            gratuity: this.gratuity || 0,
            administrativeCharges: this.administrativeCharges || 0,
            extras: this.extras || 0,
            discount: this.discount || 0,
            totalPrice: this.totalPrice || 0,
            customer: { id: customerResponse.id }
          };

          console.log('Final booking data being sent:', bookingData);

          // Determine if we're creating or updating a booking
          const bookingEndpoint = this.editMode && this.bookingId
            ? `${environment.AppBooking}/${this.bookingId}`
            : environment.AppBooking;
          
          const bookingMethod = this.editMode ? 'put' : 'post';

          this.http[bookingMethod](bookingEndpoint, bookingData)
            .subscribe({
              next: (response: any) => {
                this.messageService.add({
                  severity: 'success',
                  summary: 'Success',
                  detail: `Booking ${this.editMode ? 'updated' : 'created'} successfully!`
                });

                // Generate booking summary link
                const bookingSummaryLink = `${window.location.origin}/booking-form?id=${response.id}&payment=true`;

                // Send email with booking details and link
                const emailData = {
                  to: this.customerEmail,
                  subject: 'Booking Confirmation',
                  bookingDetails: {
                    ...bookingData,
                    id: response.id,
                    summaryLink: bookingSummaryLink
                  }
                };

                // Show confirmation dialog
                this.confirmationService.confirm({
                  message: `Booking ${this.editMode ? 'updated' : 'confirmed'} successfully! A confirmation email has been sent to ${this.customerEmail}`,
                  header: 'Booking Confirmed',
                  icon: 'pi pi-check-circle',
                  acceptLabel: 'Back',
                  rejectVisible: false,
                  accept: () => {
                    this.router.navigate(['/bookings']);
                  }
                });
                this.isLoading = false; // Hide loading spinner after success
              },
              error: (error) => {
                console.error('Error submitting booking:', error);
                this.messageService.add({
                  severity: 'error',
                  summary: 'Error',
                  detail: 'Failed to submit booking. Please try again.'
                });
                this.isLoading = false; // Hide loading spinner after error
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
          this.isLoading = false; // Hide loading spinner after error
        }
      });
  }

  loadBookingData(id: number) {
    this.isLoading = true; // Show loading spinner while fetching data
    this.http.get(`${environment.AppBooking}/${id}`).subscribe({
      next: (booking: any) => {
        console.log('Raw booking data:', booking); // Debug log for raw data
        
        // Set customer details
        this.isPaid = booking.isPaid;
        this.selectedCustomer = booking.customer;
        this.customerName = booking.customer.name;
        this.customerEmail = booking.customer.email;
        this.customerPhone = booking.customer.phone;

        // Set booking details
        this.pickupLocation = booking.pickupLocation;
        this.destination = booking.destination;
        this.flightNo = booking.flightNo || ''; // Ensure flightNo is set even if null
        console.log('Loaded flight number:', this.flightNo); // Add debug log
        this.scheduledDate = new Date(booking.scheduledDate);
        this.scheduledTime = new Date(booking.scheduledTime);
        this.selectedVehicleType = booking.vehicleType;
        this.selectedTripType = booking.tripType;
        this.selectedFeatures = booking.vehicleAddons ? booking.vehicleAddons.split(', ').filter(Boolean) : [];
        
        // Debug logs for child options
        console.log('isChildPresent raw value:', booking.isChildPresent);
        console.log('extraChildSeat raw value:', booking.extraChildSeat);
        
        // Handle child options with more robust type checking
        this.hasChild = Boolean(booking.isChildPresent);
        this.childSeat = Boolean(booking.extraChildSeat);
        
        console.log('Processed hasChild:', this.hasChild);
        console.log('Processed childSeat:', this.childSeat);
        
        this.luggageDetails = booking.luggageDetails;

        // Check URL params for activeIndex after data is loaded
        this.route.queryParams.subscribe(params => {
          if (params['activeIndex']) {
            setTimeout(() => {
              this.activeIndex = parseInt(params['activeIndex']);
              this.isPaymentMode = true;
            }, 100);
          }
        });
        
          this.isLoading = false; // Hide loading spinner after data is loaded
        
      },
      error: (error) => {
        console.error('Error loading booking:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load booking details'
        });
        this.isLoading = false; // Hide loading spinner after error
      }
    });
  }



  getFormattedDateTime(): string {
    if (this.scheduledDate && this.scheduledTime) {
      const date = new Date(this.scheduledDate);
      date.setHours(this.scheduledTime.getHours());
      date.setMinutes(this.scheduledTime.getMinutes());
      return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    }
    return '';
  }

  onPayNow() {
    if (!this.bookingId) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Booking ID is required for payment'
      });
      return;
    }

    this.isLoading = true; // Set loading state before payment

    // First update the booking status to 'confirmed'
    this.http.put(`${environment.AppBooking}/${this.bookingId}`, { 
      status: 'confirmed',
      id: this.bookingId
    }).subscribe({
      next: () => {
        // Then create Stripe checkout session
        this.paymentService.createCheckoutSession({
          amount: this.calculateTotalAmount(),
          customerEmail: this.customerEmail,
          bookingId: this.bookingId,
          successUrl: `${window.location.origin}/admin/booking`
        });
      },
      error: (error) => {
        console.error('Error updating booking status:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to update booking status',
          life: 3000
        });
        this.isLoading = false; // Reset loading state after error
      }
    });
  }

  calculateTotalAmount(): number {
    // Base amount based on vehicle type
    let baseAmount = 0;
    switch (this.selectedVehicleType) {
      case 'Sedan':
        baseAmount = 100;
        break;
      case 'SUV':
        baseAmount = 150;
        break;
      case 'Stretch Limo':
        baseAmount = 200;
        break;
      case 'Van':
        baseAmount = 180;
        break;
    }

    // Add extra charges for features
    const featureCharges = this.selectedFeatures.length * 20;

    // Add child seat charge if needed
    const childSeatCharge = this.childSeat ? 30 : 0;

    // Add round trip charge if applicable
    const roundTripCharge = this.selectedTripType === 'Round Trip' ? baseAmount * 0.5 : 0;

    return baseAmount + featureCharges + childSeatCharge + roundTripCharge;
  }

  private handlePaymentSuccess() {
    if (this.bookingId) {
      console.log('Updating booking status for ID:', this.bookingId); // Debug log
      
      // Update the booking status directly
      this.http.put(`${environment.AppBooking}/${this.bookingId}`, { 
        status: 'confirmed',
        id: this.bookingId
      })
      .subscribe({
        next: (response) => {
          console.log('Status update successful:', response); // Debug log
          this.messageService.add({
            severity: 'success',
            summary: 'Payment Successful',
            detail: 'Your booking has been confirmed!',
            life: 3000
          });
          // Add a small delay before navigation to ensure the status is updated
          setTimeout(() => {
            this.router.navigate(['/admin/booking']);
          }, 1000);
        },
        error: (error) => {
          console.error('Error updating booking status:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to update booking status',
            life: 3000
          });
        }
      });
    }
  }

  // onPaymentSuccess() {
  //   this.isLoading = false;
  //   this.messageService.add({
  //     severity: 'success',
  //     summary: 'Success',
  //     detail: 'Payment completed successfully!'
  //   });
  //   // Navigate to success page
  //   this.router.navigate(['/admins/success'], {
  //     queryParams: {
  //       bookingId: this.bookingId
  //     }
  //   });
  // }

  // onPaymentCancel() {
  //   this.isLoading = false;
  //   this.router.navigate(['/admin/payment-failed'], {
  //     queryParams: {
  //       bookingId: this.bookingId
  //     }
  //   });
  // }
} 