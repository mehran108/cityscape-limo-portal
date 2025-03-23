/* eslint-disable @nx/enforce-module-boundaries */
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { environment } from 'apps/frontend/src/environments/environment';

@Component({
  selector: 'app-payment-success',
  templateUrl: './payment-success.component.html',
  styleUrls: ['./payment-success.component.css']
})
export class PaymentSuccessComponent implements OnInit {
  constructor(private route: ActivatedRoute, private http: HttpClient) {}

  ngOnInit() {
    const sessionId = this.route.snapshot.queryParamMap.get('session_id');
    const bookingId = this.route.snapshot.queryParamMap.get('booking_id');
    if (sessionId) {
      this.http.get(`${environment.AppPayment}/verify-payment?session_id=${sessionId}&booking_id=${bookingId}`)
        .subscribe(response => {
          console.log('Payment Verified:', response);
        }, error => {
          console.error('Payment Verification Failed:', error);
        });
    }
  }
}
