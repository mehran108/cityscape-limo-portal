import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { loadStripe } from '@stripe/stripe-js';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PaymentService {
  private stripePromise = loadStripe(environment.STRIPE_KEY); // Replace with your real Stripe test key

  constructor(private http: HttpClient) {}

  // ✅ Create Stripe Checkout Session and Redirect
  async createCheckoutSession(session: any) {
    const stripe = await this.stripePromise;

    this.http.post<{ sessionId: string }>(`${environment.AppPayment}/create-checkout-session`, session)
      .subscribe(async (response) => {
        if (response.sessionId) {
          stripe?.redirectToCheckout({ sessionId: response.sessionId });
        }
      }, (error) => {
        console.error('Stripe Checkout Error:', error);
      });
  }
}
