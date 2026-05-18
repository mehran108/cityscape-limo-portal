import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TailorApiService } from '../../../../../services/tailor-api.service';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

@Component({
  selector: 'app-worker-rates',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardModule,
    TableModule,
    ButtonModule,
    ToastModule,
    DialogModule,
    SelectModule,
    InputNumberModule,
    ConfirmDialogModule
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './worker-rates.component.html',
  styleUrl: './worker-rates.component.css'
})
export class WorkerRatesComponent implements OnInit {
  workerId!: number;
  worker: any = null;
  rates: any[] = [];
  loading = false;
  showDialog = false;
  rateForm!: FormGroup;
  editingRateId: number | null = null;

  garmentTypes = [
    { label: 'Shirt', value: 'SHIRT' },
    { label: 'Pant', value: 'PANT' },
    { label: 'Suit', value: 'SUIT' },
    { label: 'Kurta', value: 'KURTA' },
    { label: 'Shalwar Kameez', value: 'SHALWAR_KAMEEZ' },
    { label: 'Waistcoat', value: 'WAISTCOAT' }
  ];

  taskTypes = [
    { label: 'Cutting', value: 'CUTTING' },
    { label: 'Stitching', value: 'STITCHING' },
    { label: 'Finishing', value: 'FINISHING' },
    { label: 'Pressing', value: 'PRESSING' },
    { label: 'Button Fixing', value: 'BUTTON_FIXING' },
    { label: 'Embroidery', value: 'EMBROIDERY' }
  ];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private tailorApi: TailorApiService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit() {
    this.initForm();
    
    this.route.queryParams.subscribe(params => {
      if (params['workerId']) {
        this.workerId = +params['workerId'];
        this.loadWorker();
        this.loadRates();
      }
    });
  }

  initForm() {
    this.rateForm = this.fb.group({
      garment_type: ['', Validators.required],
      task_type: ['', Validators.required],
      rate_amount: [0, [Validators.required, Validators.min(0)]]
    });
  }

  loadWorker() {
    this.tailorApi.getWorker(this.workerId).subscribe({
      next: (worker: any) => {
        this.worker = worker;
      },
      error: (error: any) => {
        console.error('Error loading worker:', error);
      }
    });
  }

  loadRates() {
    this.loading = true;
    this.tailorApi.getWorkerRatesByWorker(this.workerId).subscribe({
      next: (rates: any) => {
        this.rates = rates;
        this.loading = false;
      },
      error: (error: any) => {
        console.error('Error loading rates:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load rates'
        });
        this.loading = false;
      }
    });
  }

  openAddDialog() {
    this.editingRateId = null;
    this.rateForm.reset();
    this.showDialog = true;
  }

  editRate(rate: any) {
    this.editingRateId = rate.id;
    this.rateForm.patchValue({
      garment_type: rate.garment_type,
      task_type: rate.task_type,
      rate_amount: rate.rate_amount
    });
    this.showDialog = true;
  }

  saveRate() {
    if (this.rateForm.invalid) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validation Error',
        detail: 'Please fill all required fields'
      });
      return;
    }

    const rateData = {
      ...this.rateForm.value,
      worker: { id: this.workerId }
    };

    const saveRate$ = this.editingRateId
      ? this.tailorApi.updateWorkerRate(this.editingRateId, rateData)
      : this.tailorApi.createWorkerRate(rateData);

    saveRate$.subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Rate saved successfully'
        });
        this.showDialog = false;
        this.loadRates();
      },
      error: (error: any) => {
        console.error('Error saving rate:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to save rate'
        });
      }
    });
  }

  deleteRate(rate: any) {
    this.confirmationService.confirm({
      message: 'Are you sure you want to delete this rate?',
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.tailorApi.deleteWorkerRate(rate.id).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Rate deleted successfully'
            });
            this.loadRates();
          },
          error: (error: any) => {
            console.error('Error deleting rate:', error);
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Failed to delete rate'
            });
          }
        });
      }
    });
  }

  getUniqueGarmentCount(): number {
    return new Set(this.rates.map(r => r.garment_type)).size;
  }

  getUniqueTaskCount(): number {
    return new Set(this.rates.map(r => r.task_type)).size;
  }

  goBack() {
    this.router.navigate(['/admin/workers']);
  }
}
