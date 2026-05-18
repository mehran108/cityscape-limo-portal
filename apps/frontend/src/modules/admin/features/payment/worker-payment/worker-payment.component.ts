import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { SelectModule } from 'primeng/select';
import { CalendarModule } from 'primeng/calendar';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextarea } from 'primeng/inputtextarea';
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
    SelectModule,
    CalendarModule,
    InputNumberModule,
    InputTextarea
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
        this.workers = workers
          .filter((w: any) => w.is_active !== false)
          .map((w: any) => ({
            label: `${w.name} - ${w.phone}`,
            value: w
          }));
        
        if (this.workers.length === 0) {
          this.messageService.add({
            severity: 'info',
            summary: 'No Workers',
            detail: 'No active workers found. Please add workers first.'
          });
        }
      },
      error: (error) => {
        console.error('Error loading workers:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load workers'
        });
      }
    });
  }

  onWorkerChange(event: any) {
    const worker = event.value;
    if (worker && worker.id) {
      this.selectedWorkerEarnings = 0;
      this.paymentForm.patchValue({ amount: 0 });
      this.loadWorkerEarnings(worker.id);
    } else {
      this.selectedWorkerEarnings = 0;
      this.paymentForm.patchValue({ amount: 0 });
    }
  }

  loadWorkerEarnings(workerId: number) {
    this.loading = true;
    this.tailorApi.getWorkerEarnings(workerId).subscribe({
      next: (data) => {
        this.selectedWorkerEarnings = Number(data.pending) || 0;
        this.paymentForm.patchValue({
          amount: this.selectedWorkerEarnings
        });
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading worker earnings:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load worker earnings'
        });
        this.selectedWorkerEarnings = 0;
        this.paymentForm.patchValue({ amount: 0 });
        this.loading = false;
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

    if (this.loading) {
      return; // Prevent double submission
    }

    const formValue = this.paymentForm.value;
    
    if (this.selectedWorkerEarnings === 0) {
      this.messageService.add({
        severity: 'warn',
        summary: 'No Pending Earnings',
        detail: 'This worker has no unpaid earnings to record payment for'
      });
      return;
    }
    
    if (formValue.amount > this.selectedWorkerEarnings) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validation Error',
        detail: `Payment amount cannot exceed unpaid earnings of ₨${this.selectedWorkerEarnings}`
      });
      return;
    }

    if (formValue.amount <= 0) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validation Error',
        detail: 'Payment amount must be greater than zero'
      });
      return;
    }

    this.loading = true;
    this.paymentForm.disable();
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
        // Navigate immediately to prevent duplicate submissions
        setTimeout(() => {
          this.loading = false;
          this.router.navigate(['/admin/payments/worker']);
        }, 800);
      },
      error: (error) => {
        console.error('Error saving payment:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error?.error?.message || 'Failed to save payment'
        });
        this.loading = false;
        this.paymentForm.enable();
      }
    });
  }

  cancel() {
    this.router.navigate(['/admin/payments/worker']);
  }
}
