import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from 'apps/frontend/src/services/user.service';
import { User } from 'apps/frontend/src/models/user.model'; 
import { ConfirmationService, MessageService } from 'primeng/api';
import { DropdownModule } from 'primeng/dropdown';

@Component({
  selector: 'app-user-form',
  standalone: false,
 
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.scss'],
  providers: [ConfirmationService, MessageService]
})
export class UserFormComponent implements OnInit {
  userForm: FormGroup;
  userId: number | null = null;
  roles = [
    { label: 'Admin', value: 'Admin' },
    { label: 'User', value: 'user' }
  ];

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private route: ActivatedRoute,
    private router: Router,
    private messageService: MessageService
  ) {
    this.userForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      role: ['', Validators.required],
      phone: [''],
      address: ['']
    });
  }

  ngOnInit() {
    this.userId = this.route.snapshot.params['id'];
    if (this.userId) {
      this.loadUser();
    }
  }

  loadUser() {
    this.userService.getUser(this.userId!).subscribe({
      next: (user) => {
        this.userForm.patchValue(user);
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load user'
        });
      }
    });
  }

  onSubmit() {
    if (this.userForm.valid) {
      const userData = this.userForm.value;
      const request = this.userId
        ? this.userService.updateUser(this.userId, userData)
        : this.userService.createUser(userData);

      request.subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: `User ${this.userId ? 'updated' : 'created'} successfully`
          });
          this.router.navigate(['/admin-settings']);
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: `Failed to ${this.userId ? 'update' : 'create'} user`
          });
        }
      });
    }
  }

  onCancel() {
    this.router.navigate(['/admin-settings']);
  }
} 