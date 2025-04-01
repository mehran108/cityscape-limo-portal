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
    if (!session.amount || !session.customerEmail || !session.bookingId) {
      console.error('Missing required payment data:', session);
      throw new Error('Missing required payment data');
    }

    const stripe = await this.stripePromise;

    this.http.post<{ sessionId: string }>(`${environment.AppPayment}/create-checkout-session`, {
      amount: session.amount,
      customerEmail: session.customerEmail,
      bookingId: session.bookingId
    })
    .subscribe({
      next: async (response) => {
        if (response.sessionId) {
          await stripe?.redirectToCheckout({ sessionId: response.sessionId });
        }
      },
      error: (error) => {
        console.error('Stripe Checkout Error:', error);
        throw error;
      }
    });
  }
}
