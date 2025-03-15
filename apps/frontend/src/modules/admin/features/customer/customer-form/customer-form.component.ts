/* eslint-disable @angular-eslint/prefer-standalone */
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-customer-form',
  standalone: false,
  templateUrl: './customer-form.component.html',
  styleUrls: ['./customer-form.component.css']
})
export class CustomerFormComponent implements OnInit {
addCustomer() {
throw new Error('Method not implemented.');
}
  customerForm!: FormGroup;
  editMode = false;
  constructor(public fb: FormBuilder) { }

  ngOnInit() {
    this.customerForm = this.createForm();
  }
  private createForm(): FormGroup {
    return this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      address: ['', Validators.required],
      pickupLocation: ['', Validators.required],
      pickupLatLng: [null],
      destination: ['', Validators.required],
      destinationLatLng: [null]
    });
  }
  editCustomer(customer: any) {
    this.editMode = true;
    this.customerForm.patchValue({
      firstName: customer.firstName,
      lastName: customer.lastName,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      pickupLocation: customer.pickupLocation,
      pickupLatLng: customer.pickupLatLng,
      destination: customer.destination,
      destinationLatLng: customer.destinationLatLng
    });
  }
}
