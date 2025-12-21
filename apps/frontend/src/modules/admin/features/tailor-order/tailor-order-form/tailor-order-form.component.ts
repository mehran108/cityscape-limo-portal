import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { TailorApiService } from '../../../../../services/tailor-api.service';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { InputNumberModule } from 'primeng/inputnumber';
import { MessageService } from 'primeng/api';
import { StepsModule } from 'primeng/steps';
import { MenuItem } from 'primeng/api';
import { TooltipModule } from 'primeng/tooltip';
import { FileUploadModule } from 'primeng/fileupload';

@Component({
  selector: 'app-tailor-order-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardModule,
    InputTextModule,
    ButtonModule,
    ToastModule,
    DropdownModule,
    CalendarModule,
    InputNumberModule,
    StepsModule,
    TooltipModule,
    FileUploadModule
  ],
  providers: [MessageService],
  templateUrl: './tailor-order-form.component.html',
  styleUrl: './tailor-order-form.component.css'
})
export class TailorOrderFormComponent implements OnInit {
  orderForm!: FormGroup;
  orderId: number | null = null;
  loading = false;
  activeStep = 0;
  deletedItemIds: number[] = [];
  
  customers: any[] = [];
  measurements: any[] = [];
  
  garmentTypes = [
    { label: 'Shirt', value: 'SHIRT' },
    { label: 'Pant', value: 'PANT' },
    { label: 'Suit', value: 'SUIT' },
    { label: 'Kurta', value: 'KURTA' },
    { label: 'Shalwar Kameez', value: 'SHALWAR_KAMEEZ' },
    { label: 'Waistcoat', value: 'WAISTCOAT' }
  ];

  steps: MenuItem[] = [
    { label: 'Order Details' },
    { label: 'Order Items' },
    { label: 'Review' }
  ];

  constructor(
    private fb: FormBuilder,
    private tailorApi: TailorApiService,
    private router: Router,
    private route: ActivatedRoute,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.initForm();
    this.loadCustomers();
    
    this.route.queryParams.subscribe(params => {
      if (params['id']) {
        this.orderId = +params['id'];
        this.loadOrder();
      }
    });
  }

  initForm() {
    this.orderForm = this.fb.group({
      customer: [null, Validators.required],
      order_date: [new Date(), Validators.required],
      delivery_date: [null, Validators.required],
      advance_paid: [0, [Validators.required, Validators.min(0)]],
      notes: [''],
      items: this.fb.array([])
    });

    // Add one item by default
    this.addItem();
  }

  get items(): FormArray {
    return this.orderForm.get('items') as FormArray;
  }

  createItemForm(): FormGroup {
    return this.fb.group({
      id: [null],
      garment_type: ['', Validators.required],
      measurement: [null, Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]],
      item_price: [0, [Validators.required, Validators.min(0)]],
      image_url: [null],
      imageFile: [null]
    });
  }

  addItem() {
    this.items.push(this.createItemForm());
  }

  removeItem(index: number) {
    if (this.items.length > 1) {
      const item = this.items.at(index).value;
      // Track deleted items with IDs (existing items from database)
      if (item.id) {
        this.deletedItemIds.push(item.id);
      }
      this.items.removeAt(index);
    } else {
      this.messageService.add({
        severity: 'warn',
        summary: 'Warning',
        detail: 'Order must have at least one item'
      });
    }
  }

  loadCustomers() {
    this.tailorApi.getTailorCustomers().subscribe({
      next: (customers) => {
        this.customers = customers.map((c: any) => ({
          label: `${c.name} - ${c.phone}`,
          value: c
        }));
      },
      error: (error) => {
        console.error('Error loading customers:', error);
      }
    });
  }

  onCustomerChange(event: any) {
    const customer = event.value;
    if (customer && customer.id) {
      this.loadMeasurements(customer.id);
    }
  }

  loadMeasurements(customerId: number) {
    this.tailorApi.getCustomerMeasurements(customerId).subscribe({
      next: (measurements: any) => {
        this.measurements = measurements.map((m: any) => ({
          label: `${m.garment_type}`,
          value: m
        }));
      },
      error: (error: any) => {
        console.error('Error loading measurements:', error);
      }
    });
  }

  loadOrder() {
    if (!this.orderId) return;
    
    this.loading = true;
    this.tailorApi.getTailorOrder(this.orderId).subscribe({
      next: (order) => {
        // Find matching customer from the dropdown options
        const selectedCustomer = this.customers.find(c => c.value.id === order.customer?.id)?.value;
        
        this.orderForm.patchValue({
          customer: selectedCustomer || order.customer,
          order_date: new Date(order.order_date),
          delivery_date: new Date(order.delivery_date),
          advance_paid: order.advance_paid || 0,
          notes: order.notes
        });

        if (order.customer?.id) {
          this.loadMeasurements(order.customer.id);
        }

        // Load items
        this.items.clear();
        if (order.items && order.items.length > 0) {
          order.items.forEach((item: any) => {
            const itemForm = this.createItemForm();
            itemForm.patchValue(item);
            this.items.push(itemForm);
          });
        }
        
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading order:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load order'
        });
        this.loading = false;
      }
    });
  }

  nextStep() {
    if (this.activeStep === 0) {
      // Validate order details
      const customer = this.orderForm.get('customer')?.value;
      const deliveryDate = this.orderForm.get('delivery_date')?.value;
      
      if (!customer || !deliveryDate) {
        this.messageService.add({
          severity: 'warn',
          summary: 'Validation Error',
          detail: 'Please fill customer and delivery date'
        });
        return;
      }
    }

    if (this.activeStep === 1) {
      // Validate items
      if (this.items.length === 0) {
        this.messageService.add({
          severity: 'warn',
          summary: 'Validation Error',
          detail: 'Please add at least one item'
        });
        return;
      }

      const hasInvalidItem = this.items.controls.some(item => item.invalid);
      if (hasInvalidItem) {
        this.messageService.add({
          severity: 'warn',
          summary: 'Validation Error',
          detail: 'Please fill all item details'
        });
        return;
      }
    }

    this.activeStep++;
  }

  previousStep() {
    this.activeStep--;
  }

  getTotalAmount(): number {
    return this.items.controls.reduce((sum, item) => {
      const quantity = item.get('quantity')?.value || 0;
      const price = item.get('item_price')?.value || 0;
      return sum + (quantity * price);
    }, 0);
  }

  getTotalQuantity(): number {
    return this.items.controls.reduce((sum, item) => {
      const quantity = item.get('quantity')?.value || 0;
      return sum + quantity;
    }, 0);
  }

  getDaysBetweenDates(): number {
    const orderDate = this.orderForm.get('order_date')?.value;
    const deliveryDate = this.orderForm.get('delivery_date')?.value;
    
    if (!orderDate || !deliveryDate) {
      return 0;
    }

    const diffTime = Math.abs(new Date(deliveryDate).getTime() - new Date(orderDate).getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }

  onSubmit() {
    if (this.orderForm.invalid) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validation Error',
        detail: 'Please fill all required fields'
      });
      return;
    }

    this.loading = true;
    const formValue = this.orderForm.value;
    
    const orderData = {
      customer: { id: formValue.customer.id },
      order_date: formValue.order_date,
      delivery_date: formValue.delivery_date,
      total_price: this.getTotalAmount(),
      advance_paid: formValue.advance_paid || 0,
      notes: formValue.notes,
      status: 'BOOKED'
    };

    const saveOrder$ = this.orderId
      ? this.tailorApi.updateTailorOrder(this.orderId, orderData)
      : this.tailorApi.createTailorOrder(orderData);

    saveOrder$.subscribe({
      next: (order) => {
        this.saveOrderItems(order.id);
      },
      error: (error) => {
        console.error('Error saving order:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to save order'
        });
        this.loading = false;
      }
    });
  }

  saveOrderItems(orderId: number) {
    const promises: Promise<any>[] = [];

    // Delete removed items
    this.deletedItemIds.forEach(itemId => {
      promises.push(this.tailorApi.deleteOrderItem(itemId).toPromise());
    });

    // Create or update items
    this.items.controls.forEach(itemForm => {
      const item = itemForm.value;
      const itemData = {
        order: { id: orderId },
        garment_type: item.garment_type,
        measurement: { id: item.measurement.id },
        quantity: item.quantity,
        item_price: item.item_price,
        image_url: item.image_url || null
      };

      // If item has an ID, update it; otherwise create new
      if (item.id) {
        promises.push(this.tailorApi.updateOrderItem(item.id, itemData).toPromise());
      } else {
        promises.push(this.tailorApi.createOrderItem(itemData).toPromise());
      }
    });

    Promise.all(promises).then(() => {
      this.messageService.add({
        severity: 'success',
        summary: 'Success',
        detail: 'Order saved successfully'
      });
      this.loading = false;
      this.router.navigate(['/admin/orders']);
    }).catch(error => {
      console.error('Error saving order items:', error);
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Order saved but failed to save some items'
      });
      this.loading = false;
    });
  }

  cancel() {
    this.router.navigate(['/tailor-orders']);
  }
  triggerFileInput(index: number) {
    const fileInput = document.getElementById(`file-${index}`) as HTMLInputElement;
    fileInput?.click();
  }

  onImageSelect(event: any, index: number) {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        this.messageService.add({
          severity: 'error',
          summary: 'Invalid File',
          detail: 'Please select an image file (JPG, PNG, etc.)'
        });
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.messageService.add({
          severity: 'error',
          summary: 'File Too Large',
          detail: 'Image size must be less than 5MB'
        });
        return;
      }

      const item = this.items.at(index);
      
      // Convert to base64 and store
      const reader = new FileReader();
      reader.onload = (e: any) => {
        item.patchValue({
          imageFile: file,
          image_url: e.target.result
        });
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage(index: number) {
    const item = this.items.at(index);
    item.patchValue({
      imageFile: null,
      image_url: null
    });
    
    // Clear file input
    const fileInput = document.getElementById(`file-${index}`) as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  getImagePreview(index: number): string {
    const item = this.items.at(index);
    return item.get('image_url')?.value || '';
  }}
