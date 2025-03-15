import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-payment-success',
  templateUrl: './payment-success.component.html',
  styleUrls: ['./payment-success.component.css']
})
export class PaymentSuccessComponent implements OnInit {
  constructor(private route: ActivatedRoute, private http: HttpClient) {}

  ngOnInit() {
    const sessionId = this.route.snapshot.queryParamMap.get('session_id');
    if (sessionId) {
      this.http.get(`http://localhost:3000/api/payments/verify-payment?session_id=${sessionId}`)
        .subscribe(response => {
          console.log('Payment Verified:', response);
        }, error => {
          console.error('Payment Verification Failed:', error);
        });
    }
  }
}
