import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { InputNumberModule } from 'primeng/inputnumber';
import { Textarea } from 'primeng/inputtextarea';
import { MessageService } from 'primeng/api';
import { TailorApiService } from 'apps/frontend/src/services/tailor-api.service';

@Component({
  selector: 'app-worker-payment',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardModule,
    ButtonModule,
    ToastModule,
    DropdownModule,
    CalendarModule,
    InputNumberModule,
    Textarea
  ],
  providers: [MessageService],
  templateUrl: './worker-payment.component.html',
  styleUrl: './worker-payment.component.css'
})
export class WorkerPaymentComponent implements OnInit {
  paymentForm!: FormGroup;
  loading = false;
  workers: any[] = [];
  selectedWorkerEarnings = 0;

  constructor(
    private fb: FormBuilder,
    private tailorApi: TailorApiService,
    private router: Router,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.initForm();
    this.loadWorkers();
  }

  initForm() {
    this.paymentForm = this.fb.group({
      worker: [null, Validators.required],
      amount: [0, [Validators.required, Validators.min(1)]],
      payment_date: [new Date(), Validators.required],
      notes: ['']
    });
  }

  loadWorkers() {
    this.tailorApi.getWorkers().subscribe({
      next: (workers) => {
        this.workers = workers.map((w: any) => ({
          label: `${w.name} - ${w.phone}`,
          value: w
        }));
      },
      error: (error) => {
        console.error('Error loading workers:', error);
      }
    });
  }

  onWorkerChange(event: any) {
    const worker = event.value;
    if (worker && worker.id) {
      this.loadWorkerEarnings(worker.id);
    }
  }

  loadWorkerEarnings(workerId: number) {
    this.tailorApi.getWorkerEarnings(workerId).subscribe({
      next: (data) => {
        this.selectedWorkerEarnings = data.unpaid_earnings || 0;
        this.paymentForm.patchValue({
          amount: this.selectedWorkerEarnings
        });
      },
      error: (error) => {
        console.error('Error loading worker earnings:', error);
      }
    });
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
    
    if (formValue.amount > this.selectedWorkerEarnings) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validation Error',
        detail: `Payment amount cannot exceed unpaid earnings of ₨${this.selectedWorkerEarnings}`
      });
      return;
    }

    this.loading = true;
    const paymentData = {
      worker: { id: formValue.worker.id },
      amount: formValue.amount,
      payment_date: formValue.payment_date,
      notes: formValue.notes
    };

    this.tailorApi.createWorkerPayment(paymentData).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Payment recorded successfully'
        });
        this.loading = false;
        this.router.navigate(['/admin/payments/worker']);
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
    this.router.navigate(['/worker-payments']);
  }
}
