import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { baseURL, environment } from '../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private BASE_URL = baseURL; // Update this with your backend URL

  constructor(private http: HttpClient) {}

  // Handle Errors with detailed messages
  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'Something went wrong. Please try again later.';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      switch (error.status) {
        case 400:
          errorMessage = error.error?.message || 'Invalid request. Please check your input.';
          break;
        case 401:
          errorMessage = 'Unauthorized. Please login again.';
          break;
        case 403:
          errorMessage = 'You do not have permission to perform this action.';
          break;
        case 404:
          errorMessage = 'Resource not found.';
          break;
        case 409:
          errorMessage = error.error?.message || 'Conflict. The resource already exists.';
          break;
        case 500:
          errorMessage = 'Server error. Please contact support.';
          break;
        default:
          errorMessage = error.error?.message || `Error: ${error.status} ${error.statusText}`;
      }
    }
    
    console.error('API Error:', { status: error.status, message: errorMessage, error: error.error });
    return throwError(() => new Error(errorMessage));
  }

  // ─────────────────────────────────────────────────────
  // AUTHENTICATION ENDPOINTS
  // ─────────────────────────────────────────────────────
  login(credentials: { email: string; password: string }): Observable<any> {
    return this.http
      .post(`${this.BASE_URL}/auth/login`, credentials)
      .pipe(catchError(this.handleError));
  }

  register(userData: any): Observable<any> {
    return this.http
      .post(`${this.BASE_URL}/auth/register`, userData)
      .pipe(catchError(this.handleError));
  }

  logout(): Observable<any> {
    return this.http
      .post(`${this.BASE_URL}/auth/logout`, {})
      .pipe(catchError(this.handleError));
  }

  // ─────────────────────────────────────────────────────
  // CUSTOMER MANAGEMENT ENDPOINTS
  // ─────────────────────────────────────────────────────

  createCustomer(customerData: any): Observable<any> {
    return this.http
      .post(`${this.BASE_URL}/customers`, customerData)
      .pipe(catchError(this.handleError));
  }

  getCustomers(): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/customers`)
      .pipe(catchError(this.handleError));
  }
  getCustomerProfile(customerId: string): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/customers/${customerId}`)
      .pipe(catchError(this.handleError));
  }

  updateCustomerProfile(customerId: string, updateData: any): Observable<any> {
    return this.http
      .put(`${this.BASE_URL}/customers/${customerId}`, updateData)
      .pipe(catchError(this.handleError));
  }

  deleteCustomerAccount(customerId: string): Observable<any> {
    return this.http
      .delete(`${this.BASE_URL}/customers/${customerId}`)
      .pipe(catchError(this.handleError));
  }

  getCustomerBookings(customerId: string): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/customers/${customerId}/bookings`)
      .pipe(catchError(this.handleError));
  }

  getCustomerPayments(customerId: string): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/customers/${customerId}/payments`)
      .pipe(catchError(this.handleError));
  }

  // ─────────────────────────────────────────────────────
  // PAYMENT ENDPOINTS (Stripe Integration)
  // ─────────────────────────────────────────────────────
  createCheckoutSession(amount: number, email: string): Observable<any> {
    return this.http
      .post(`${this.BASE_URL}/payment/create-checkout-session`, {
        amount,
        email,
      })
      .pipe(catchError(this.handleError));
  }

  verifyPayment(sessionId: string): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/payment/verify-payment?session_id=${sessionId}`)
      .pipe(catchError(this.handleError));
  }

  getTransactionHistory(customerId: string): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/payment/history/${customerId}`)
      .pipe(catchError(this.handleError));
  }

  // ─────────────────────────────────────────────────────
  // BOOKING ENDPOINTS
  // ─────────────────────────────────────────────────────
  createBooking(bookingData: any): Observable<any> {
    return this.http
      .post(`${this.BASE_URL}/bookings`, bookingData)
      .pipe(catchError(this.handleError));
  }

  getBookings(): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/bookings`)
      .pipe(catchError(this.handleError));
  }

  getBookingById(bookingId: string): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/bookings/${bookingId}`)
      .pipe(catchError(this.handleError));
  }

  cancelBooking(bookingId: string): Observable<any> {
    return this.http
      .delete(`${this.BASE_URL}/bookings/cancel/${bookingId}`)
      .pipe(catchError(this.handleError));
  }

  getBooking(id: string): Observable<any> {
    return this.http.get(`${this.BASE_URL}/bookings/${id}`);
  }

  // ─────────────────────────────────────────────────────
  // LOCATION & DISTANCE CALCULATION
  // ─────────────────────────────────────────────────────
  getDistanceAndTime(
    pickup: [number, number],
    destination: [number, number]
  ): Observable<any> {
    return this.http
      .get(`https://api.openrouteservice.org/v2/directions/driving-car`, {
        params: {
          api_key: environment.OPEN_ROUTE_API_KEY,
          start: `${pickup.toString()}`,
          end: `${destination.toString()}`,
        },
      })
      .pipe(catchError(this.handleError));
  }

  // ─────────────────────────────────────────────────────
  // EMAIL & NOTIFICATIONS
  // ─────────────────────────────────────────────────────
  sendBookingConfirmation(email: string, bookingId: string): Observable<any> {
    return this.http
      .post(`${this.BASE_URL}/email/send-booking-confirmation`, {
        email,
        bookingId,
      })
      .pipe(catchError(this.handleError));
  }

  sendPaymentReceipt(email: string, transactionId: string): Observable<any> {
    return this.http
      .post(`${this.BASE_URL}/email/send-payment-receipt`, {
        email,
        transactionId,
      })
      .pipe(catchError(this.handleError));
  }

  // ─────────────────────────────────────────────────────
  // USER MANAGEMENT ENDPOINTS
  // ─────────────────────────────────────────────────────

  createUser(UserData: any): Observable<any> {
    return this.http
      .post(`${this.BASE_URL}/Users`, UserData)
      .pipe(catchError(this.handleError));
  }
  getUserByEmail(email: string): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/Users/findByEmail/${email}`)
      .pipe(catchError(this.handleError));
  }
  getUsers(): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/Users`)
      .pipe(catchError(this.handleError));
  }
  getUserProfile(UserId: string): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/Users/${UserId}`)
      .pipe(catchError(this.handleError));
  }

  updateUserProfile(UserId: string, updateData: any): Observable<any> {
    return this.http
      .put(`${this.BASE_URL}/Users/${UserId}`, updateData)
      .pipe(catchError(this.handleError));
  }

  deleteUserAccount(UserId: string): Observable<any> {
    return this.http
      .delete(`${this.BASE_URL}/Users/${UserId}`)
      .pipe(catchError(this.handleError));
  }
}
