import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BookingDataService {
  private readonly STORAGE_KEY = 'booking_data';
  private bookingDataSubject = new BehaviorSubject<any>(this.getStoredData());
  bookingData$ = this.bookingDataSubject.asObservable();

  private getStoredData(): any {
    const storedData = localStorage.getItem(this.STORAGE_KEY);
    console.log('Retrieved stored booking data:', storedData);
    return storedData ? JSON.parse(storedData) : null;
  }

  setBookingData(data: any) {
    console.log('Setting booking data:', data);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    this.bookingDataSubject.next(data);
    console.log('Booking data set successfully');
  }

  getBookingData() {
    const data = this.bookingDataSubject.value;
    console.log('Getting booking data:', data);
    return data;
  }

  clearBookingData() {
    console.log('Clearing booking data');
    localStorage.removeItem(this.STORAGE_KEY);
    this.bookingDataSubject.next(null);
  }
} 