import { Controller, Get, Query } from '@nestjs/common';
import { ReportService } from './report.service';

@Controller('reports')
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  @Get('worker-earnings')
  getWorkerEarnings(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string
  ): Promise<any[]> {
    return this.reportService.getWorkerEarningsReport(
      new Date(startDate),
      new Date(endDate)
    );
  }

  @Get('order-profit')
  getOrderProfit(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string
  ): Promise<any[]> {
    return this.reportService.getOrderProfitReport(
      new Date(startDate),
      new Date(endDate)
    );
  }

  @Get('revenue')
  getRevenue(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string
  ): Promise<any> {
    return this.reportService.getRevenueReport(
      new Date(startDate),
      new Date(endDate)
    );
  }

  @Get('pending-orders')
  getPendingOrders(): Promise<any[]> {
    return this.reportService.getPendingOrdersReport();
  }

  @Get('dashboard')
  getDashboard(): Promise<any> {
    return this.reportService.getDashboardSummary();
  }
}


