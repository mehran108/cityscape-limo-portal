import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LocalstorageService } from 'apps/frontend/src/services/localstorage.service';
import { USER_ID, USER_INFO, USER_TOKEN_INFO } from 'apps/frontend/src/common/keys';
import { ApiService } from 'apps/frontend/src/services/api.service';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { PasswordModule } from 'primeng/password';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    InputTextModule,
    ButtonModule,
    PasswordModule,
    ToastModule
  ],
  providers: [MessageService],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  username = '';
  password = '';
  loading = false;

  constructor(
    private storage: LocalstorageService,
    private router: Router,
    private apiService: ApiService,
    private messageService: MessageService
  ) {}

  async onLogin() {
    if (!this.username || !this.password) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Required Fields',
        detail: 'Please enter both username and password',
      });
      return;
    }

    this.loading = true;

    try {
      // Call your authentication API here
      const user = await this.apiService.getUserByEmail(this.username).toPromise();
      
      if (user) {
        // Store user information
        this.storage.set(USER_TOKEN_INFO, 'token-placeholder');
        this.storage.set(USER_INFO, user);
        this.storage.set(USER_ID, user.id);
        
        this.messageService.add({
          severity: 'success',
          summary: 'Login Successful',
          detail: 'Welcome to Tailor Management System',
        });
        
        setTimeout(() => {
          this.router.navigate(['/']);
        }, 500);
      } else {
        this.messageService.add({
          severity: 'error',
          summary: 'Login Failed',
          detail: 'Invalid username or password',
        });
      }
    } catch (error) {
      this.messageService.add({
        severity: 'error',
        summary: 'Login Error',
        detail: 'An error occurred during login. Please try again.',
      });
    } finally {
      this.loading = false;
    }
  }
}
