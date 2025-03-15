import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { loadStripe } from '@stripe/stripe-js';

@Injectable({
  providedIn: 'root',
})
export class PaymentService {
  private stripePromise = loadStripe(`pk_test_51Hj2gqB9ilB7jpgFN2bHruCWhqo0epRZ5NUBgtClQl2y2iK7ajR6vbUf1PzMwxI7T6CoyZNyPlRP31odDNxdpkGo00HYn4KU8o`); // Replace with your real Stripe test key
  private backendUrl = 'http://localhost:3000/api/payments'; // NestJS Backend URL

  constructor(private http: HttpClient) {}

  // ✅ Create Stripe Checkout Session and Redirect
  async createCheckoutSession(amount: number) {
    const stripe = await this.stripePromise;

    this.http.post<{ sessionId: string }>(`${this.backendUrl}/create-checkout-session`, { amount })
      .subscribe(async (response) => {
        if (response.sessionId) {
          stripe?.redirectToCheckout({ sessionId: response.sessionId });
        }
      }, (error) => {
        console.error('Stripe Checkout Error:', error);
      });
  }
}
