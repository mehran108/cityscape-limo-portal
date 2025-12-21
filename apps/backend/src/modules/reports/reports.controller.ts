import { Controller, Get, Query, Param } from '@nestjs/common';
import { ReportsService } from './reports.service';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  /**
   * GET /reports/sales
   * Weekly sales report with optional date range filter
   * @param startDate - YYYY-MM-DD format
   * @param endDate - YYYY-MM-DD format
   */
  @Get('sales')
  async getSalesReport(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    return await this.reportsService.getSalesReport(startDate, endDate);
  }

  /**
   * GET /reports/sales/monthly
   * Monthly sales summary
   * @param year - Year to filter (e.g., 2025)
   */
  @Get('sales/monthly')
  async getMonthlySalesReport(@Query('year') year?: string) {
    const yearNum = year ? parseInt(year) : undefined;
    return await this.reportsService.getMonthlySalesReport(yearNum);
  }

  /**
   * GET /reports/customer-dues
   * List of customers with pending balances
   */
  @Get('customer-dues')
  async getCustomerDueReport() {
    return await this.reportsService.getCustomerDueReport();
  }

  /**
   * GET /reports/worker-earnings
   * Worker earnings from completed tasks
   * @param startDate - YYYY-MM-DD format
   * @param endDate - YYYY-MM-DD format
   * @param workerId - Filter by specific worker
   */
  @Get('worker-earnings')
  async getWorkerEarningsReport(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('workerId') workerId?: string
  ) {
    const workerIdNum = workerId ? parseInt(workerId) : undefined;
    return await this.reportsService.getWorkerEarningsReport(
      startDate,
      endDate,
      workerIdNum
    );
  }

  /**
   * GET /reports/worker-dues
   * Worker payment dues (earned vs paid)
   */
  @Get('worker-dues')
  async getWorkerPaymentDueReport() {
    return await this.reportsService.getWorkerPaymentDueReport();
  }

  /**
   * GET /reports/pending-work
   * All pending/in-progress tasks
   */
  @Get('pending-work')
  async getPendingWorkReport() {
    return await this.reportsService.getPendingWorkReport();
  }

  /**
   * GET /reports/order-status-summary
   * Count of orders in each status
   */
  @Get('order-status-summary')
  async getOrderStatusSummary() {
    return await this.reportsService.getOrderStatusSummary();
  }

  /**
   * GET /reports/profit-loss
   * Profit & Loss summary
   * @param startDate - YYYY-MM-DD format
   * @param endDate - YYYY-MM-DD format
   */
  @Get('profit-loss')
  async getProfitLossReport(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    return await this.reportsService.getProfitLossReport(startDate, endDate);
  }

  /**
   * GET /reports/profit-loss/detailed
   * Detailed P&L with breakdowns
   * @param startDate - YYYY-MM-DD format
   * @param endDate - YYYY-MM-DD format
   */
  @Get('profit-loss/detailed')
  async getDetailedProfitLossReport(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    return await this.reportsService.getDetailedProfitLossReport(
      startDate,
      endDate
    );
  }

  /**
   * GET /reports/delivery-schedule
   * Upcoming deliveries
   * @param daysAhead - Number of days to look ahead (default: 7)
   */
  @Get('delivery-schedule')
  async getDeliveryScheduleReport(@Query('daysAhead') daysAhead?: string) {
    const days = daysAhead ? parseInt(daysAhead) : 7;
    return await this.reportsService.getDeliveryScheduleReport(days);
  }

  /**
   * GET /reports/overdue-orders
   * Orders past delivery date
   */
  @Get('overdue-orders')
  async getOverdueOrdersReport() {
    return await this.reportsService.getOverdueOrdersReport();
  }

  /**
   * GET /reports/order-financial
   * Financial breakdown per order
   * @param orderId - Specific order ID (optional)
   */
  @Get('order-financial')
  async getOrderFinancialReport(@Query('orderId') orderId?: string) {
    const orderIdNum = orderId ? parseInt(orderId) : undefined;
    return await this.reportsService.getOrderFinancialReport(orderIdNum);
  }

  /**
   * GET /reports/order-financial/:orderId/items
   * Item-level financial breakdown for specific order
   * @param orderId - Order ID
   */
  @Get('order-financial/:orderId/items')
  async getOrderItemFinancialBreakdown(@Param('orderId') orderId: string) {
    return await this.reportsService.getOrderItemFinancialBreakdown(
      parseInt(orderId)
    );
  }

  /**
   * GET /reports/top-customers
   * Best customers by spending
   * @param limit - Number of customers to return (default: 20)
   */
  @Get('top-customers')
  async getTopCustomersReport(@Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit) : 20;
    return await this.reportsService.getTopCustomersReport(limitNum);
  }

  /**
   * GET /reports/task-efficiency
   * Task completion efficiency by task type
   */
  @Get('task-efficiency')
  async getTaskEfficiencyReport() {
    return await this.reportsService.getTaskEfficiencyReport();
  }

  /**
   * GET /reports/garment-popularity
   * Most ordered garment types
   * @param startDate - YYYY-MM-DD format
   * @param endDate - YYYY-MM-DD format
   */
  @Get('garment-popularity')
  async getGarmentPopularityReport(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    return await this.reportsService.getGarmentPopularityReport(
      startDate,
      endDate
    );
  }

  /**
   * GET /reports/dashboard
   * Quick dashboard summary with key metrics
   */
  @Get('dashboard')
  async getDashboardSummary() {
    return await this.reportsService.getDashboardSummary();
  }
}
