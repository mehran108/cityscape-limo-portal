import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { baseURL } from '../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class TailorApiService {
  private BASE_URL = baseURL;

  constructor(private http: HttpClient) {}

  private handleError(error: any): Observable<never> {
    let errorMessage = 'An error occurred. Please try again later.';
    
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else if (error.status) {
      switch (error.status) {
        case 400:
          errorMessage = 'Invalid request. Please check your input.';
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
        case 500:
          errorMessage = 'Server error. Please contact support.';
          break;
        default:
          errorMessage = error.error?.message || `Error: ${error.status}`;
      }
    }
    
    console.error('API Error:', { status: error.status, message: errorMessage });
    return throwError(() => new Error(errorMessage));
  }

  // ─────────────────────────────────────────────────────
  // TAILOR CUSTOMER ENDPOINTS
  // ─────────────────────────────────────────────────────
  createTailorCustomer(customerData: any): Observable<any> {
    return this.http
      .post(`${this.BASE_URL}/tailor-customers`, customerData)
      .pipe(catchError(this.handleError));
  }

  getTailorCustomers(search?: string): Observable<any> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    return this.http
      .get(`${this.BASE_URL}/tailor-customers`, { params })
      .pipe(catchError(this.handleError));
  }

  getTailorCustomer(id: number): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/tailor-customers/${id}`)
      .pipe(catchError(this.handleError));
  }

  getCustomerHistory(id: number): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/tailor-customers/${id}/history`)
      .pipe(catchError(this.handleError));
  }

  updateTailorCustomer(id: number, customerData: any): Observable<any> {
    return this.http
      .put(`${this.BASE_URL}/tailor-customers/${id}`, customerData)
      .pipe(catchError(this.handleError));
  }

  deleteTailorCustomer(id: number): Observable<any> {
    return this.http
      .delete(`${this.BASE_URL}/tailor-customers/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ─────────────────────────────────────────────────────
  // MEASUREMENT ENDPOINTS
  // ─────────────────────────────────────────────────────
  createMeasurement(measurementData: any): Observable<any> {
    return this.http
      .post(`${this.BASE_URL}/measurements`, measurementData)
      .pipe(catchError(this.handleError));
  }

  getMeasurements(): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/measurements`)
      .pipe(catchError(this.handleError));
  }

  getMeasurement(id: number): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/measurements/${id}`)
      .pipe(catchError(this.handleError));
  }

  getCustomerMeasurements(customerId: number): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/measurements/customer/${customerId}`)
      .pipe(catchError(this.handleError));
  }

  getCustomerMeasurementsByGarment(customerId: number, garmentType: string): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/measurements/customer/${customerId}/garment/${garmentType}`)
      .pipe(catchError(this.handleError));
  }

  updateMeasurement(id: number, measurementData: any): Observable<any> {
    return this.http
      .put(`${this.BASE_URL}/measurements/${id}`, measurementData)
      .pipe(catchError(this.handleError));
  }

  deleteMeasurement(id: number): Observable<any> {
    return this.http
      .delete(`${this.BASE_URL}/measurements/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ─────────────────────────────────────────────────────
  // WORKER ENDPOINTS
  // ─────────────────────────────────────────────────────
  createWorker(workerData: any): Observable<any> {
    return this.http
      .post(`${this.BASE_URL}/workers`, workerData)
      .pipe(catchError(this.handleError));
  }

  getWorkers(includeInactive = false): Observable<any> {
    let params = new HttpParams();
    if (includeInactive) params = params.set('includeInactive', 'true');
    return this.http
      .get(`${this.BASE_URL}/workers`, { params })
      .pipe(catchError(this.handleError));
  }

  getWorker(id: number): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/workers/${id}`)
      .pipe(catchError(this.handleError));
  }

  getWorkerEarnings(id: number): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/workers/${id}/earnings`)
      .pipe(catchError(this.handleError));
  }

  updateWorker(id: number, workerData: any): Observable<any> {
    return this.http
      .put(`${this.BASE_URL}/workers/${id}`, workerData)
      .pipe(catchError(this.handleError));
  }

  deactivateWorker(id: number): Observable<any> {
    return this.http
      .patch(`${this.BASE_URL}/workers/${id}/deactivate`, {})
      .pipe(catchError(this.handleError));
  }

  activateWorker(id: number): Observable<any> {
    return this.http
      .patch(`${this.BASE_URL}/workers/${id}/activate`, {})
      .pipe(catchError(this.handleError));
  }

  deleteWorker(id: number): Observable<any> {
    return this.http
      .delete(`${this.BASE_URL}/workers/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ─────────────────────────────────────────────────────
  // WORKER RATE ENDPOINTS
  // ─────────────────────────────────────────────────────
  createWorkerRate(rateData: any): Observable<any> {
    return this.http
      .post(`${this.BASE_URL}/worker-rates`, rateData)
      .pipe(catchError(this.handleError));
  }

  getWorkerRates(): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/worker-rates`)
      .pipe(catchError(this.handleError));
  }

  getWorkerRatesByWorker(workerId: number): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/worker-rates/worker/${workerId}`)
      .pipe(catchError(this.handleError));
  }

  findWorkerRate(workerId: number, garmentType: string, taskType: string): Observable<any> {
    let params = new HttpParams()
      .set('workerId', workerId.toString())
      .set('garmentType', garmentType)
      .set('taskType', taskType);
    return this.http
      .get(`${this.BASE_URL}/worker-rates/find`, { params })
      .pipe(catchError(this.handleError));
  }

  updateWorkerRate(id: number, rateData: any): Observable<any> {
    return this.http
      .put(`${this.BASE_URL}/worker-rates/${id}`, rateData)
      .pipe(catchError(this.handleError));
  }

  deleteWorkerRate(id: number): Observable<any> {
    return this.http
      .delete(`${this.BASE_URL}/worker-rates/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ─────────────────────────────────────────────────────
  // TASK TYPE ENDPOINTS
  // ─────────────────────────────────────────────────────
  createTaskType(taskTypeData: any): Observable<any> {
    return this.http
      .post(`${this.BASE_URL}/task-types`, taskTypeData)
      .pipe(catchError(this.handleError));
  }

  getTaskTypes(): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/task-types`)
      .pipe(catchError(this.handleError));
  }

  getTaskTypesByGarment(garmentType: string): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/task-types/garment/${garmentType}`)
      .pipe(catchError(this.handleError));
  }

  updateTaskType(id: number, taskTypeData: any): Observable<any> {
    return this.http
      .put(`${this.BASE_URL}/task-types/${id}`, taskTypeData)
      .pipe(catchError(this.handleError));
  }

  deleteTaskType(id: number): Observable<any> {
    return this.http
      .delete(`${this.BASE_URL}/task-types/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ─────────────────────────────────────────────────────
  // TAILOR ORDER ENDPOINTS
  // ─────────────────────────────────────────────────────
  createTailorOrder(orderData: any): Observable<any> {
    return this.http
      .post(`${this.BASE_URL}/tailor-orders`, orderData)
      .pipe(catchError(this.handleError));
  }

  getTailorOrders(): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/tailor-orders`)
      .pipe(catchError(this.handleError));
  }

  getTailorOrder(id: number): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/tailor-orders/${id}`)
      .pipe(catchError(this.handleError));
  }

  getTailorOrderSummary(id: number): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/tailor-orders/${id}/summary`)
      .pipe(catchError(this.handleError));
  }

  getOrdersByStatus(status: string): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/tailor-orders/status/${status}`)
      .pipe(catchError(this.handleError));
  }

  getOrdersByCustomer(customerId: number): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/tailor-orders/customer/${customerId}`)
      .pipe(catchError(this.handleError));
  }

  getOrdersByDateRange(startDate: string, endDate: string): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate);
    return this.http
      .get(`${this.BASE_URL}/tailor-orders/date-range`, { params })
      .pipe(catchError(this.handleError));
  }

  getOrderByNumber(orderNumber: string): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/tailor-orders/number/${orderNumber}`)
      .pipe(catchError(this.handleError));
  }

  getPendingOrders(): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/tailor-orders/pending`)
      .pipe(catchError(this.handleError));
  }

  updateTailorOrder(id: number, orderData: any): Observable<any> {
    return this.http
      .put(`${this.BASE_URL}/tailor-orders/${id}`, orderData)
      .pipe(catchError(this.handleError));
  }

  updateOrderStatus(id: number, status: string): Observable<any> {
    return this.http
      .patch(`${this.BASE_URL}/tailor-orders/${id}/status`, { status })
      .pipe(catchError(this.handleError));
  }

  deleteTailorOrder(id: number): Observable<any> {
    return this.http
      .delete(`${this.BASE_URL}/tailor-orders/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ─────────────────────────────────────────────────────
  // ORDER ITEM ENDPOINTS
  // ─────────────────────────────────────────────────────
  createOrderItem(itemData: any): Observable<any> {
    return this.http
      .post(`${this.BASE_URL}/order-items`, itemData)
      .pipe(catchError(this.handleError));
  }

  getOrderItems(): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/order-items`)
      .pipe(catchError(this.handleError));
  }

  getOrderItemsByOrder(orderId: number): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/order-items/order/${orderId}`)
      .pipe(catchError(this.handleError));
  }

  updateOrderItem(id: number, itemData: any): Observable<any> {
    return this.http
      .put(`${this.BASE_URL}/order-items/${id}`, itemData)
      .pipe(catchError(this.handleError));
  }

  deleteOrderItem(id: number): Observable<any> {
    return this.http
      .delete(`${this.BASE_URL}/order-items/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ─────────────────────────────────────────────────────
  // TASK ASSIGNMENT ENDPOINTS
  // ─────────────────────────────────────────────────────
  createTaskAssignment(assignmentData: any): Observable<any> {
    return this.http
      .post(`${this.BASE_URL}/task-assignments`, assignmentData)
      .pipe(catchError(this.handleError));
  }

  getTaskAssignments(): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/task-assignments`)
      .pipe(catchError(this.handleError));
  }

  getTaskAssignmentsByWorker(workerId: number): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/task-assignments/worker/${workerId}`)
      .pipe(catchError(this.handleError));
  }

  getWorkerPendingTasks(workerId: number): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/task-assignments/worker/${workerId}/pending`)
      .pipe(catchError(this.handleError));
  }

  getTaskAssignmentsByOrderItem(orderItemId: number): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/task-assignments/order-item/${orderItemId}`)
      .pipe(catchError(this.handleError));
  }

  getTaskAssignmentsByStatus(status: string): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/task-assignments/status/${status}`)
      .pipe(catchError(this.handleError));
  }

  updateTaskAssignment(id: number, assignmentData: any): Observable<any> {
    return this.http
      .put(`${this.BASE_URL}/task-assignments/${id}`, assignmentData)
      .pipe(catchError(this.handleError));
  }

  updateTaskStatus(id: number, status: string): Observable<any> {
    return this.http
      .patch(`${this.BASE_URL}/task-assignments/${id}/status`, { status })
      .pipe(catchError(this.handleError));
  }

  markTaskCompleted(id: number): Observable<any> {
    return this.http
      .patch(`${this.BASE_URL}/task-assignments/${id}/complete`, {})
      .pipe(catchError(this.handleError));
  }

  markTaskInProgress(id: number): Observable<any> {
    return this.http
      .patch(`${this.BASE_URL}/task-assignments/${id}/in-progress`, {})
      .pipe(catchError(this.handleError));
  }

  deleteTaskAssignment(id: number): Observable<any> {
    return this.http
      .delete(`${this.BASE_URL}/task-assignments/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ─────────────────────────────────────────────────────
  // WORKER PAYMENT ENDPOINTS
  // ─────────────────────────────────────────────────────
  createWorkerPayment(paymentData: any): Observable<any> {
    return this.http
      .post(`${this.BASE_URL}/worker-payments`, paymentData)
      .pipe(catchError(this.handleError));
  }

  getWorkerPayments(): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/worker-payments`)
      .pipe(catchError(this.handleError));
  }

  getWorkerPaymentsByWorker(workerId: number): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/worker-payments/worker/${workerId}`)
      .pipe(catchError(this.handleError));
  }

  getTotalPaidToWorker(workerId: number): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/worker-payments/worker/${workerId}/total`)
      .pipe(catchError(this.handleError));
  }

  getWorkerPaymentsByDateRange(startDate: string, endDate: string): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate);
    return this.http
      .get(`${this.BASE_URL}/worker-payments/date-range`, { params })
      .pipe(catchError(this.handleError));
  }

  updateWorkerPayment(id: number, paymentData: any): Observable<any> {
    return this.http
      .put(`${this.BASE_URL}/worker-payments/${id}`, paymentData)
      .pipe(catchError(this.handleError));
  }

  deleteWorkerPayment(id: number): Observable<any> {
    return this.http
      .delete(`${this.BASE_URL}/worker-payments/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ─────────────────────────────────────────────────────
  // CUSTOMER PAYMENT ENDPOINTS
  // ─────────────────────────────────────────────────────
  createCustomerPayment(paymentData: any): Observable<any> {
    return this.http
      .post(`${this.BASE_URL}/customer-payments`, paymentData)
      .pipe(catchError(this.handleError));
  }

  getCustomerPayments(): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/customer-payments`)
      .pipe(catchError(this.handleError));
  }

  getCustomerPaymentsByOrder(orderId: number): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/customer-payments/order/${orderId}`)
      .pipe(catchError(this.handleError));
  }

  getTotalPaidForOrder(orderId: number): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/customer-payments/order/${orderId}/total`)
      .pipe(catchError(this.handleError));
  }

  getCustomerPaymentsByDateRange(startDate: string, endDate: string): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate);
    return this.http
      .get(`${this.BASE_URL}/customer-payments/date-range`, { params })
      .pipe(catchError(this.handleError));
  }

  updateCustomerPayment(id: number, paymentData: any): Observable<any> {
    return this.http
      .put(`${this.BASE_URL}/customer-payments/${id}`, paymentData)
      .pipe(catchError(this.handleError));
  }

  deleteCustomerPayment(id: number): Observable<any> {
    return this.http
      .delete(`${this.BASE_URL}/customer-payments/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ─────────────────────────────────────────────────────
  // EXPENSE ENDPOINTS
  // ─────────────────────────────────────────────────────
  createExpense(expenseData: any): Observable<any> {
    return this.http
      .post(`${this.BASE_URL}/expenses`, expenseData)
      .pipe(catchError(this.handleError));
  }

  getExpenses(): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/expenses`)
      .pipe(catchError(this.handleError));
  }

  getExpenseCategories(): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/expenses/categories`)
      .pipe(catchError(this.handleError));
  }

  getExpensesByCategory(category: string): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/expenses/category/${category}`)
      .pipe(catchError(this.handleError));
  }

  getTotalByCategory(category: string): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/expenses/category/${category}/total`)
      .pipe(catchError(this.handleError));
  }

  getExpensesByDateRange(startDate: string, endDate: string): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate);
    return this.http
      .get(`${this.BASE_URL}/expenses/date-range`, { params })
      .pipe(catchError(this.handleError));
  }

  getTotalExpensesByDateRange(startDate: string, endDate: string): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate);
    return this.http
      .get(`${this.BASE_URL}/expenses/date-range/total`, { params })
      .pipe(catchError(this.handleError));
  }

  updateExpense(id: number, expenseData: any): Observable<any> {
    return this.http
      .put(`${this.BASE_URL}/expenses/${id}`, expenseData)
      .pipe(catchError(this.handleError));
  }

  deleteExpense(id: number): Observable<any> {
    return this.http
      .delete(`${this.BASE_URL}/expenses/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ─────────────────────────────────────────────────────
  // REPORT ENDPOINTS
  // ─────────────────────────────────────────────────────
  getWorkerEarningsReport(startDate: string, endDate: string): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate);
    return this.http
      .get(`${this.BASE_URL}/reports/worker-earnings`, { params })
      .pipe(catchError(this.handleError));
  }

  getOrderProfitReport(startDate: string, endDate: string): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate);
    return this.http
      .get(`${this.BASE_URL}/reports/order-profit`, { params })
      .pipe(catchError(this.handleError));
  }

  getRevenueReport(startDate: string, endDate: string): Observable<any> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate);
    return this.http
      .get(`${this.BASE_URL}/reports/revenue`, { params })
      .pipe(catchError(this.handleError));
  }

  getPendingOrdersReport(): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/reports/pending-orders`)
      .pipe(catchError(this.handleError));
  }

  getDashboardSummary(): Observable<any> {
    return this.http
      .get(`${this.BASE_URL}/reports/dashboard`)
      .pipe(catchError(this.handleError));
  }
}
