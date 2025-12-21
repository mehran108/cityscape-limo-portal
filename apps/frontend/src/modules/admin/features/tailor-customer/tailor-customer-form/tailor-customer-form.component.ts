import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormArray } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { DropdownModule } from 'primeng/dropdown';
import { Textarea } from 'primeng/inputtextarea';
import { MessageService } from 'primeng/api';
import { TabViewModule } from 'primeng/tabview';
import { AccordionModule } from 'primeng/accordion';
import { TailorApiService } from 'apps/frontend/src/services/tailor-api.service';

@Component({
  selector: 'app-tailor-customer-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardModule,
    InputTextModule,
    ButtonModule,
    ToastModule,
    DropdownModule,
    Textarea,
    TabViewModule,
    AccordionModule
  ],
  providers: [MessageService],
  templateUrl: './tailor-customer-form.component.html',
  styleUrl: './tailor-customer-form.component.css'
})
export class TailorCustomerFormComponent implements OnInit {
  customerForm!: FormGroup;
  measurementForms: FormGroup[] = [];
  customerId: number | null = null;
  loading = false;
  
  garmentTypes = [
    { label: 'Shirt', value: 'SHIRT' },
    { label: 'Pant', value: 'PANT' },
    { label: 'Suit', value: 'SUIT' },
    { label: 'Kurta', value: 'KURTA' },
    { label: 'Shalwar Kameez', value: 'SHALWAR_KAMEEZ' },
    { label: 'Waistcoat', value: 'WAISTCOAT' }
  ];

  measurementFields: any = {
    SHIRT: [
      { name: 'length', label: 'Length' },
      { name: 'shoulder', label: 'Shoulder' },
      { name: 'chest', label: 'Chest' },
      { name: 'waist', label: 'Waist' },
      { name: 'sleeve', label: 'Sleeve' },
      { name: 'neck', label: 'Neck' },
      { name: 'cuff', label: 'Cuff' }
    ],
    PANT: [
      { name: 'length', label: 'Length' },
      { name: 'waist', label: 'Waist' },
      { name: 'hip', label: 'Hip' },
      { name: 'thigh', label: 'Thigh' },
      { name: 'knee', label: 'Knee' },
      { name: 'bottom', label: 'Bottom' },
      { name: 'crotch', label: 'Crotch' }
    ],
    SUIT: [
      { name: 'jacket_length', label: 'Jacket Length' },
      { name: 'shoulder', label: 'Shoulder' },
      { name: 'chest', label: 'Chest' },
      { name: 'waist', label: 'Waist' },
      { name: 'sleeve', label: 'Sleeve' },
      { name: 'neck', label: 'Neck' },
      { name: 'pant_length', label: 'Pant Length' },
      { name: 'pant_waist', label: 'Pant Waist' },
      { name: 'hip', label: 'Hip' }
    ],
    KURTA: [
      { name: 'length', label: 'Length' },
      { name: 'shoulder', label: 'Shoulder' },
      { name: 'chest', label: 'Chest' },
      { name: 'waist', label: 'Waist' },
      { name: 'sleeve', label: 'Sleeve' },
      { name: 'neck', label: 'Neck' },
      { name: 'slit', label: 'Slit' }
    ],
    SHALWAR_KAMEEZ: [
      { name: 'kameez_length', label: 'Kameez Length' },
      { name: 'shoulder', label: 'Shoulder' },
      { name: 'chest', label: 'Chest' },
      { name: 'waist', label: 'Waist' },
      { name: 'sleeve', label: 'Sleeve' },
      { name: 'shalwar_length', label: 'Shalwar Length' },
      { name: 'shalwar_waist', label: 'Shalwar Waist' }
    ],
    WAISTCOAT: [
      { name: 'length', label: 'Length' },
      { name: 'shoulder', label: 'Shoulder' },
      { name: 'chest', label: 'Chest' },
      { name: 'waist', label: 'Waist' },
      { name: 'back_length', label: 'Back Length' }
    ]
  };

  constructor(
    private fb: FormBuilder,
    private tailorApi: TailorApiService,
    private router: Router,
    private route: ActivatedRoute,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.initForm();
    
    this.route.queryParams.subscribe(params => {
      if (params['id']) {
        this.customerId = +params['id'];
        this.loadCustomer();
      }
    });
  }

  initForm() {
    this.customerForm = this.fb.group({
      name: ['', Validators.required],
      phone: ['', Validators.required],
      address: ['']
    });
  }

  createMeasurementForm(garmentType: string): FormGroup {
    const fields = this.measurementFields[garmentType] || [];
    const group: any = {
      garment_type: [garmentType, Validators.required],
      notes: ['']
    };
    
    fields.forEach((field: any) => {
      group[field.name] = [''];
    });
    
    const form = this.fb.group(group);
    
    // Listen for garment type changes and rebuild form controls
    form.get('garment_type')?.valueChanges.subscribe((newGarmentType) => {
      if (newGarmentType) {
        this.updateFormFieldsForGarmentType(form, newGarmentType);
      }
    });
    
    return form;
  }

  updateFormFieldsForGarmentType(form: FormGroup, garmentType: any) {
    const fields = this.measurementFields[garmentType] || [];
    const currentValues = form.value;
    
    // Remove all measurement fields except garment_type and notes
    Object.keys(form.controls).forEach(key => {
      if (key !== 'garment_type' && key !== 'notes') {
        form.removeControl(key);
      }
    });
    
    // Add new fields for the selected garment type
    fields.forEach((field: any) => {
      const value = currentValues[field.name] || '';
      form.addControl(field.name, this.fb.control(value));
    });
  }

  addMeasurement(garmentType?: string) {
    const form = this.createMeasurementForm(garmentType || 'SHIRT');
    this.measurementForms.push(form);
  }

  removeMeasurement(index: number) {
    this.measurementForms.splice(index, 1);
  }

  loadCustomer() {
    if (!this.customerId) return;
    
    this.loading = true;
    this.tailorApi.getTailorCustomer(this.customerId).subscribe({
      next: (customer) => {
        this.customerForm.patchValue(customer);
        
        // Load measurements
        if (customer.measurements && customer.measurements.length > 0) {
          customer.measurements.forEach((measurement: any) => {
            const form = this.createMeasurementForm(measurement.garment_type);
            form.patchValue({
              garment_type: measurement.garment_type,
              notes: measurement.notes,
              ...measurement.measurement_json
            });
            this.measurementForms.push(form);
          });
        }
        
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading customer:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load customer'
        });
        this.loading = false;
      }
    });
  }

  getMeasurementFields(garmentType: string) {
    return this.measurementFields[garmentType] || [];
  }

  onSubmit() {
    if (this.customerForm.invalid) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validation Error',
        detail: 'Please fill all required fields'
      });
      return;
    }

    this.loading = true;
    const customerData = this.customerForm.value;

    const saveCustomer$ = this.customerId
      ? this.tailorApi.updateTailorCustomer(this.customerId, customerData)
      : this.tailorApi.createTailorCustomer(customerData);

    saveCustomer$.subscribe({
      next: (customer) => {
        // Save measurements
        this.saveMeasurements(customer.id);
      },
      error: (error) => {
        console.error('Error saving customer:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to save customer'
        });
        this.loading = false;
      }
    });
  }

  saveMeasurements(customerId: number) {
    if (this.measurementForms.length === 0) {
      this.messageService.add({
        severity: 'success',
        summary: 'Success',
        detail: 'Customer saved successfully'
      });
      this.router.navigate(['/admin/customers']);
      return;
    }

    const measurementPromises = this.measurementForms.map(form => {
      const garmentType = form.value.garment_type;
      const notes = form.value.notes;
      const fields = this.getMeasurementFields(garmentType);
      
      const measurement_json: any = {};
      fields.forEach((field: any) => {
        if (form.value[field.name]) {
          measurement_json[field.name] = form.value[field.name];
        }
      });

      const measurementData = {
        customer: { id: customerId },
        garment_type: garmentType,
        measurement_json: measurement_json,
        notes: notes
      };

      return this.tailorApi.createMeasurement(measurementData).toPromise();
    });

    Promise.all(measurementPromises).then(() => {
      this.messageService.add({
        severity: 'success',
        summary: 'Success',
        detail: 'Customer and measurements saved successfully'
      });
      this.loading = false;
      this.router.navigate(['/admin/customers']);
    }).catch(error => {
      console.error('Error saving measurements:', error);
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Customer saved but failed to save some measurements'
      });
      this.loading = false;
    });
  }

  cancel() {
    this.router.navigate(['/admin/customers']);
  }
}
