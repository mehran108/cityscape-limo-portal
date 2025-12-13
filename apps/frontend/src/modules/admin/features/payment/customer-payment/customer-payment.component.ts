import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { InputNumberModule } from 'primeng/inputnumber';
import { Textarea } from 'primeng/inputtextarea';
import { MessageService } from 'primeng/api';
import { TailorApiService } from 'apps/frontend/src/services/tailor-api.service';

@Component({
  selector: 'app-customer-payment',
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
    Textarea
  ],
  providers: [MessageService],
  templateUrl: './customer-payment.component.html',
  styleUrl: './customer-payment.component.css'
})
export class CustomerPaymentComponent implements OnInit {
  paymentForm!: FormGroup;
  orderId: number | null = null;
  order: any = null;
  loading = false;

  orders: any[] = [];

  paymentModes = [
    { label: 'Cash', value: 'CASH' },
    { label: 'Bank Transfer', value: 'BANK_TRANSFER' },
    { label: 'Card', value: 'CARD' },
    { label: 'Mobile Payment', value: 'MOBILE_PAYMENT' }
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
    this.loadOrders();
    
    this.route.queryParams.subscribe(params => {
      if (params['orderId']) {
        this.orderId = +params['orderId'];
        this.loadOrder();
      }
    });
  }

  initForm() {
    this.paymentForm = this.fb.group({
      order: [null, Validators.required],
      amount: [0, [Validators.required, Validators.min(1)]],
      payment_mode: ['CASH', Validators.required],
      payment_date: [new Date(), Validators.required],
      notes: ['']
    });
  }

  loadOrders() {
    this.tailorApi.getTailorOrders().subscribe({
      next: (orders) => {
        this.orders = orders.map((o: any) => ({
          label: `${o.order_number} - ${o.customer?.name} (Balance: ₨${(o.total_amount - (o.total_paid || 0))})`,
          value: o,
          disabled: (o.total_amount - (o.total_paid || 0)) <= 0
        }));
      },
      error: (error) => {
        console.error('Error loading orders:', error);
      }
    });
  }

  loadOrder() {
    if (!this.orderId) return;
    
    this.loading = true;
    this.tailorApi.getTailorOrder(this.orderId).subscribe({
      next: (order) => {
        this.order = order;
        this.paymentForm.patchValue({
          order: order,
          amount: order.total_amount - (order.total_paid || 0)
        });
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

  getOrderBalance(): number {
    const order = this.paymentForm.get('order')?.value;
    if (!order) return 0;
    return (order.total_amount || 0) - (order.total_paid || 0);
  }

  onSubmit() {
    if (this.paymentForm.invalid) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validation Error',
        detail: 'Please fill all required fields'
      });
      return;
    }

    const formValue = this.paymentForm.value;
    const balance = this.getOrderBalance();
    
    if (formValue.amount > balance) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validation Error',
        detail: `Payment amount cannot exceed balance of ₨${balance}`
      });
      return;
    }

    this.loading = true;
    const paymentData = {
      order: { id: formValue.order.id },
      amount: formValue.amount,
      payment_mode: formValue.payment_mode,
      payment_date: formValue.payment_date,
      notes: formValue.notes
    };

    this.tailorApi.createCustomerPayment(paymentData).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Payment recorded successfully'
        });
        this.loading = false;
        if (this.orderId) {
          this.router.navigate(['/admin/orders/details'], { queryParams: { id: this.orderId } });
        } else {
          this.router.navigate(['/customer-payments']);
        }
      },
      error: (error) => {
        console.error('Error saving payment:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to save payment'
        });
        this.loading = false;
      }
    });
  }

  cancel() {
    if (this.orderId) {
      this.router.navigate(['/tailor-orders/view'], { queryParams: { id: this.orderId } });
    } else {
      this.router.navigate(['/customer-payments']);
    }
  }
}
