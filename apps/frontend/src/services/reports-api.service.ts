import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { baseURL } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ReportsApiService {
  private readonly BASE_URL = baseURL;

  constructor(private http: HttpClient) {}

  // Sales Reports
  getSalesReport(startDate?: string, endDate?: string): Observable<any> {
    let url = `${this.BASE_URL}/reports/sales`;
    const params: string[] = [];
    if (startDate) params.push(`startDate=${startDate}`);
    if (endDate) params.push(`endDate=${endDate}`);
    if (params.length > 0) url += `?${params.join('&')}`;
    return this.http.get(url);
  }

  getMonthlySalesReport(year?: number): Observable<any> {
    let url = `${this.BASE_URL}/reports/sales/monthly`;
    if (year) url += `?year=${year}`;
    return this.http.get(url);
  }

  // Customer Reports
  getCustomerDueReport(): Observable<any> {
    return this.http.get(`${this.BASE_URL}/reports/customer-dues`);
  }

  // Worker Reports
  getWorkerEarningsReport(startDate?: string, endDate?: string, workerId?: number): Observable<any> {
    let url = `${this.BASE_URL}/reports/worker-earnings`;
    const params: string[] = [];
    if (startDate) params.push(`startDate=${startDate}`);
    if (endDate) params.push(`endDate=${endDate}`);
    if (workerId) params.push(`workerId=${workerId}`);
    if (params.length > 0) url += `?${params.join('&')}`;
    return this.http.get(url);
  }

  getWorkerPaymentDueReport(): Observable<any> {
    return this.http.get(`${this.BASE_URL}/reports/worker-dues`);
  }

  // Task Reports
  getPendingWorkReport(): Observable<any> {
    return this.http.get(`${this.BASE_URL}/reports/pending-work`);
  }

  getTaskEfficiencyReport(): Observable<any> {
    return this.http.get(`${this.BASE_URL}/reports/task-efficiency`);
  }

  // Order Reports
  getOrderStatusSummary(): Observable<any> {
    return this.http.get(`${this.BASE_URL}/reports/order-status-summary`);
  }

  getDeliveryScheduleReport(daysAhead?: number): Observable<any> {
    let url = `${this.BASE_URL}/reports/delivery-schedule`;
    if (daysAhead) url += `?daysAhead=${daysAhead}`;
    return this.http.get(url);
  }

  getOverdueOrdersReport(): Observable<any> {
    return this.http.get(`${this.BASE_URL}/reports/overdue-orders`);
  }

  getOrderFinancialReport(orderId?: number): Observable<any> {
    let url = `${this.BASE_URL}/reports/order-financial`;
    if (orderId) url += `?orderId=${orderId}`;
    return this.http.get(url);
  }

  getOrderItemFinancialBreakdown(orderId: number): Observable<any> {
    return this.http.get(`${this.BASE_URL}/reports/order-financial/${orderId}/items`);
  }

  // Financial Reports
  getProfitLossReport(startDate?: string, endDate?: string): Observable<any> {
    let url = `${this.BASE_URL}/reports/profit-loss`;
    const params: string[] = [];
    if (startDate) params.push(`startDate=${startDate}`);
    if (endDate) params.push(`endDate=${endDate}`);
    if (params.length > 0) url += `?${params.join('&')}`;
    return this.http.get(url);
  }

  getDetailedProfitLossReport(startDate?: string, endDate?: string): Observable<any> {
    let url = `${this.BASE_URL}/reports/profit-loss/detailed`;
    const params: string[] = [];
    if (startDate) params.push(`startDate=${startDate}`);
    if (endDate) params.push(`endDate=${endDate}`);
    if (params.length > 0) url += `?${params.join('&')}`;
    return this.http.get(url);
  }

  // Other Reports
  getTopCustomersReport(limit?: number): Observable<any> {
    let url = `${this.BASE_URL}/reports/top-customers`;
    if (limit) url += `?limit=${limit}`;
    return this.http.get(url);
  }

  getGarmentPopularityReport(startDate?: string, endDate?: string): Observable<any> {
    let url = `${this.BASE_URL}/reports/garment-popularity`;
    const params: string[] = [];
    if (startDate) params.push(`startDate=${startDate}`);
    if (endDate) params.push(`endDate=${endDate}`);
    if (params.length > 0) url += `?${params.join('&')}`;
    return this.http.get(url);
  }

  // Dashboard
  getDashboardSummary(): Observable<any> {
    return this.http.get(`${this.BASE_URL}/reports/dashboard`);
  }
}
