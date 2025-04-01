/* eslint-disable @nx/enforce-module-boundaries */
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from 'apps/frontend/src/environments/environment';
import { CommonModule } from '@angular/common';
import { UIModule } from '../../ui.module';

@Component({
  selector: 'app-payment-success',
  standalone: true,
  imports: [CommonModule, UIModule],
  templateUrl: './payment-success.component.html',
  styleUrls: ['./payment-success.component.scss']
})
export class PaymentSuccessComponent implements OnInit {
  countdown = 5;
  isLoading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit() {
    const sessionId = this.route.snapshot.queryParamMap.get('session_id');
    const bookingId = this.route.snapshot.queryParamMap.get('booking_id');

    if (!sessionId || !bookingId) {
      console.error('Missing session_id or booking_id');
      this.router.navigate(['/payment-failed']);
      return;
    }

    this.http.get(`${environment.AppPayment}/verify-payment?session_id=${sessionId}&booking_id=${bookingId}`)
      .subscribe({
        next: (response) => {
          console.log('Payment Verified:', response);
          this.isLoading = false;
          this.startCountdown();
        },
        error: (error) => {
          console.error('Payment Verification Failed:', error);
          this.error = 'Payment verification failed. Please contact support.';
          this.isLoading = false;
        }
      });
  }

  private startCountdown() {
    const timer = setInterval(() => {
      this.countdown--;
      if (this.countdown <= 0) {
        clearInterval(timer);
        window.location.href = 'https://www.cityscapelimo.com/about-us/';
      }
    }, 1000);
  }

  contactSupport() {
    window.location.href = 'mailto:info@teal-crocodile-622031.hostingersite.com';
  }
}
