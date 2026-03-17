/* eslint-disable @angular-eslint/prefer-standalone */
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ApiService } from 'apps/frontend/src/services/api.service';

@Component({
  selector: 'app-customer-form',
  standalone: false,
  templateUrl: './customer-form.component.html',
  styleUrls: ['./customer-form.component.css']
})
export class CustomerFormComponent implements OnInit {
  customerForm!: FormGroup;
  editMode = false;
  isSubmitting = false;
  customerId: string | null = null;
  private navState: any;

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private router: Router,
    private route: ActivatedRoute,
    private apiService: ApiService
  ) {
    // Must be read in constructor — getCurrentNavigation() is null by ngOnInit
    const nav = this.router.getCurrentNavigation();
    this.navState = nav?.extras?.state ?? history.state;
  }

  ngOnInit() {
    this.customerForm = this.createForm();
    
    const state = this.navState;
    
    if (state && state.isEdit && state.customer) {
      this.editMode = true;
      this.customerId = state.customer.id;
      this.populateForm(state.customer);
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      address: ['', Validators.required],
      // pickupLocation: [''],
      // pickupLatLng: [null],
      // destination: [''],
      // destinationLatLng: [null]
    });
  }

  private populateForm(customer: any) {
    // If we already have firstName and lastName, use them directly
    if (customer.firstName && customer.lastName) {
      this.customerForm.patchValue({
        firstName: customer.firstName,
        lastName: customer.lastName,
        email: customer.email,
        phone: customer.phone,
        address: customer.address
      });
    } else {
      // Otherwise split the name
      const nameParts = customer.name.split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';

      this.customerForm.patchValue({
        firstName: firstName,
        lastName: lastName,
        email: customer.email,
        phone: customer.phone,
        address: customer.address
      });
    }
  }

  addCustomer() {
    if (this.customerForm.valid) {
      this.isSubmitting = true;
      const formData = this.customerForm.value;
      const customerData = {
        name: `${formData.firstName} ${formData.lastName}`.trim(),
        email: formData.email,
        phone: formData.phone,
        address: formData.address
      };
      
      const operation = this.editMode && this.customerId
        ? this.apiService.updateCustomerProfile(this.customerId.toString(), customerData)
        : this.apiService.createCustomer(customerData);

      operation.subscribe({
        next: (response: any) => {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: this.editMode ? 'Customer updated successfully' : 'Customer saved successfully'
          });
          this.customerForm.reset();
          this.router.navigate(['/customers']);
        },
        error: (error: any) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: this.editMode ? 'Failed to update customer' : 'Failed to save customer'
          });
        },
        complete: () => {
          this.isSubmitting = false;
        }
      });
    }
  }

  cancel() {
    this.router.navigate(['/customers']);
  }
}

