import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { TailorApiService } from '../../../../../services/tailor-api.service';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { InputTextarea } from 'primeng/inputtextarea';
import { CheckboxModule } from 'primeng/checkbox';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-worker-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardModule,
    InputTextModule,
    ButtonModule,
    ToastModule,
    InputTextarea,
    CheckboxModule
  ],
  providers: [MessageService],
  templateUrl: './worker-form.component.html',
  styleUrl: './worker-form.component.css'
})
export class WorkerFormComponent implements OnInit {
  workerForm!: FormGroup;
  workerId: number | null = null;
  loading = false;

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
        this.workerId = +params['id'];
        this.loadWorker();
      }
    });
  }

  initForm() {
    this.workerForm = this.fb.group({
      name: ['', Validators.required],
      phone: ['', Validators.required],
      skill: [''],
      is_active: [true]
    });
  }

  loadWorker() {
    if (!this.workerId) return;
    
    this.loading = true;
    this.tailorApi.getWorker(this.workerId).subscribe({
      next: (worker: any) => {
        this.workerForm.patchValue(worker);
        this.loading = false;
      },
      error: (error: any) => {
        console.error('Error loading worker:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load worker'
        });
        this.loading = false;
      }
    });
  }

  onSubmit() {
    if (this.workerForm.invalid) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validation Error',
        detail: 'Please fill all required fields'
      });
      return;
    }

    this.loading = true;
    const workerData = this.workerForm.value;

    const saveWorker$ = this.workerId
      ? this.tailorApi.updateWorker(this.workerId, workerData)
      : this.tailorApi.createWorker(workerData);

    saveWorker$.subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Worker saved successfully'
        });
        this.loading = false;
        this.router.navigate(['/admin/workers']);
      },
      error: (error: any) => {
        console.error('Error saving worker:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to save worker'
        });
        this.loading = false;
      }
    });
  }

  cancel() {
    this.router.navigate(['/admin/workers']);
  }
}
