import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TailorOrder } from '../tailor-order/tailor-order';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(TailorOrder)
    private readonly orderRepository: Repository<TailorOrder>
  ) {}

  /**
   * 📊 REPORT 1: WEEKLY SALES REPORT
   * Shows total orders, sales, advance, and balance grouped by week
   */
  async getSalesReport(startDate?: string, endDate?: string): Promise<any[]> {
    const query = `
      SELECT 
        YEARWEEK(tor.order_date, 1) as week_number,
        DATE(DATE_SUB(tor.order_date, INTERVAL WEEKDAY(tor.order_date) DAY)) as week_start,
        DATE(DATE_ADD(DATE_SUB(tor.order_date, INTERVAL WEEKDAY(tor.order_date) DAY), INTERVAL 6 DAY)) as week_end,
        COUNT(tor.id) as total_orders,
        SUM(tor.total_price) as total_sales,
        SUM(tor.advance_paid) + COALESCE(SUM(cp.amount), 0) as total_advance,
        SUM(tor.total_price) - (SUM(tor.advance_paid) + COALESCE(SUM(cp.amount), 0)) as total_balance
      FROM tailor_order tor
      LEFT JOIN customer_payment cp ON tor.id = cp.orderId
      WHERE 1=1
        ${startDate ? `AND tor.order_date >= '${startDate}'` : ''}
        ${endDate ? `AND tor.order_date <= '${endDate}'` : ''}
      GROUP BY YEARWEEK(tor.order_date, 1), week_start, week_end
      ORDER BY week_number DESC
    `;

    return await this.orderRepository.query(query);
  }

  /**
   * 📊 REPORT 1b: MONTHLY SALES SUMMARY
   * Aggregates by month for broader view
   */
  async getMonthlySalesReport(year?: number): Promise<any[]> {
    const query = `
      SELECT 
        YEAR(order_date) as year,
        MONTH(order_date) as month,
        DATE_FORMAT(order_date, '%Y-%m') as month_year,
        COUNT(*) as total_orders,
        SUM(total_price) as total_sales,
        SUM(advance_paid) as total_advance,
        SUM(total_price - advance_paid) as total_balance
      FROM tailor_order
      WHERE 1=1
        ${year ? `AND YEAR(order_date) = ${year}` : ''}
      GROUP BY YEAR(order_date), MONTH(order_date)
      ORDER BY year DESC, month DESC
    `;

    return await this.orderRepository.query(query);
  }

  /**
   * 👤 REPORT 2: CUSTOMER DUE REPORT
   * Lists customers with pending payment balances
   */
  async getCustomerDueReport(): Promise<any[]> {
    const query = `
      SELECT 
        tc.id as customer_id,
        tc.name as customer_name,
        tc.phone,
        COALESCE(SUM(tor.total_price), 0) as total_order_amount,
        COALESCE(SUM(tor.advance_paid), 0) + COALESCE(payments.total_paid, 0) as total_paid,
        COALESCE(SUM(tor.total_price), 0) - (COALESCE(SUM(tor.advance_paid), 0) + COALESCE(payments.total_paid, 0)) as balance_due
      FROM tailor_customer tc
      LEFT JOIN tailor_order tor ON tc.id = tor.customerId
      LEFT JOIN (
        SELECT 
          tor2.customerId,
          SUM(cp.amount) as total_paid
        FROM customer_payment cp
        INNER JOIN tailor_order tor2 ON cp.orderId = tor2.id
        GROUP BY tor2.customerId
      ) payments ON tc.id = payments.customerId
      GROUP BY tc.id, tc.name, tc.phone, payments.total_paid
      HAVING balance_due > 0.01
      ORDER BY balance_due DESC
    `;

    return await this.orderRepository.query(query);
  }

  /**
   * 🧵 REPORT 3: WORKER EARNINGS REPORT
   * Total earnings per worker from completed tasks
   */
  async getWorkerEarningsReport(
    startDate?: string,
    endDate?: string,
    workerId?: number
  ): Promise<any[]> {
    const query = `
      SELECT 
        w.id as worker_id,
        w.name as worker_name,
        w.phone as phone,
        COUNT(ta.id) as tasks_completed,
        SUM(ta.rate * oi.quantity) as total_earnings
      FROM worker w
      INNER JOIN task_assignment ta ON w.id = ta.workerId
      INNER JOIN order_item oi ON ta.orderItemId = oi.id
      WHERE ta.status = 'COMPLETED'
        ${startDate ? `AND ta.completed_at >= '${startDate}'` : ''}
        ${endDate ? `AND ta.completed_at <= '${endDate}'` : ''}
        ${workerId ? `AND w.id = ${workerId}` : ''}
      GROUP BY w.id, w.name, w.phone
      ORDER BY total_earnings DESC
    `;

    return await this.orderRepository.query(query);
  }

  /**
   * 🧵 REPORT 4: WORKER PAYMENT DUE REPORT
   * Shows earned vs paid amounts for each worker
   */
  async getWorkerPaymentDueReport(): Promise<any[]> {
    const query = `
      SELECT 
        w.id as worker_id,
        w.name as worker_name,
        w.phone as phone,
        COALESCE(earnings.total_earned, 0) as total_earned,
        COALESCE(payments.total_paid, 0) as total_paid,
        COALESCE(earnings.total_earned, 0) - COALESCE(payments.total_paid, 0) as balance_due
      FROM worker w
      LEFT JOIN (
        SELECT 
          ta.workerId,
          SUM(ta.rate * oi.quantity) as total_earned
        FROM task_assignment ta
        INNER JOIN order_item oi ON ta.orderItemId = oi.id
        WHERE ta.status = 'COMPLETED'
        GROUP BY ta.workerId
      ) earnings ON w.id = earnings.workerId
      LEFT JOIN (
        SELECT 
          workerId,
          SUM(amount) as total_paid
        FROM worker_payment
        GROUP BY workerId
      ) payments ON w.id = payments.workerId
      WHERE w.is_active = 1
      HAVING balance_due > 0
      ORDER BY balance_due DESC
    `;

    return await this.orderRepository.query(query);
  }

  /**
   * 🕒 REPORT 5: PENDING WORK REPORT
   * Shows all incomplete tasks with order and worker details
   */
  async getPendingWorkReport(): Promise<any[]> {
    const query = `
      SELECT 
        tor.order_number,
        tc.name as customer_name,
        tc.phone as customer_phone,
        oi.garment_type,
        oi.quantity,
        ta.task_type,
        w.name as worker_name,
        ta.status as task_status,
        ta.assigned_at,
        tor.delivery_date
      FROM task_assignment ta
      INNER JOIN order_item oi ON ta.orderItemId = oi.id
      INNER JOIN tailor_order tor ON oi.orderId = tor.id
      INNER JOIN tailor_customer tc ON tor.customerId = tc.id
      INNER JOIN worker w ON ta.workerId = w.id
      WHERE ta.status IN ('ASSIGNED', 'IN_PROGRESS')
      ORDER BY tor.delivery_date ASC, ta.assigned_at ASC
    `;

    return await this.orderRepository.query(query);
  }

  /**
   * 📦 REPORT 6: ORDER STATUS SUMMARY REPORT
   * Count of orders in each status
   */
  async getOrderStatusSummary(): Promise<any[]> {
    const query = `
      SELECT 
        status,
        COUNT(*) as total_orders,
        SUM(total_price) as total_value
      FROM tailor_order
      GROUP BY status
      ORDER BY FIELD(status, 'BOOKED', 'CUTTING', 'STITCHING', 'FINISHING', 'READY', 'DELIVERED')
    `;

    return await this.orderRepository.query(query);
  }

  /**
   * 💰 REPORT 7: PROFIT & LOSS REPORT
   * Net profit calculation: Customer Payments - Worker Payments - Expenses
   */
  async getProfitLossReport(startDate?: string, endDate?: string): Promise<any> {
    const query = `
      SELECT 
        COALESCE(customer_revenue.total, 0) as customer_payments,
        COALESCE(worker_costs.total, 0) as worker_payments,
        COALESCE(business_expenses.total, 0) as expenses,
        COALESCE(customer_revenue.total, 0) - COALESCE(worker_costs.total, 0) - COALESCE(business_expenses.total, 0) as net_profit
      FROM (SELECT 1) dummy
      LEFT JOIN (
        SELECT SUM(amount) as total
        FROM customer_payment
        WHERE 1=1
          ${startDate ? `AND payment_date >= '${startDate}'` : ''}
          ${endDate ? `AND payment_date <= '${endDate}'` : ''}
      ) customer_revenue ON 1=1
      LEFT JOIN (
        SELECT SUM(amount) as total
        FROM worker_payment
        WHERE 1=1
          ${startDate ? `AND payment_date >= '${startDate}'` : ''}
          ${endDate ? `AND payment_date <= '${endDate}'` : ''}
      ) worker_costs ON 1=1
      LEFT JOIN (
        SELECT SUM(amount) as total
        FROM expense
        WHERE 1=1
          ${startDate ? `AND expense_date >= '${startDate}'` : ''}
          ${endDate ? `AND expense_date <= '${endDate}'` : ''}
      ) business_expenses ON 1=1
    `;

    const result = await this.orderRepository.query(query);
    return result[0];
  }

  /**
   * 💰 REPORT 7b: DETAILED PROFIT & LOSS BREAKDOWN
   * Shows breakdown by category for expenses and detailed metrics
   */
  async getDetailedProfitLossReport(startDate?: string, endDate?: string): Promise<any> {
    // Main summary
    const summary = await this.getProfitLossReport(startDate, endDate);

    // Expense breakdown by category
    const expenseBreakdown = await this.orderRepository.query(`
      SELECT 
        category,
        SUM(amount) as total,
        COUNT(*) as count
      FROM expense
      WHERE 1=1
        ${startDate ? `AND expense_date >= '${startDate}'` : ''}
        ${endDate ? `AND expense_date <= '${endDate}'` : ''}
      GROUP BY category
      ORDER BY total DESC
    `);

    // Worker payment breakdown
    const workerBreakdown = await this.orderRepository.query(`
      SELECT 
        w.name as worker_name,
        SUM(wp.amount) as total_paid,
        COUNT(wp.id) as payment_count
      FROM worker_payment wp
      INNER JOIN worker w ON wp.workerId = w.id
      WHERE 1=1
        ${startDate ? `AND wp.payment_date >= '${startDate}'` : ''}
        ${endDate ? `AND wp.payment_date <= '${endDate}'` : ''}
      GROUP BY w.id, w.name
      ORDER BY total_paid DESC
      LIMIT 10
    `);

    return {
      summary,
      expense_breakdown: expenseBreakdown,
      top_workers_paid: workerBreakdown
    };
  }

  /**
   * 📅 REPORT 8: DELIVERY SCHEDULE REPORT
   * Orders due for delivery in specified timeframe
   */
  async getDeliveryScheduleReport(daysAhead: number = 7): Promise<any[]> {
    const query = `
      SELECT 
        tor.order_number,
        tc.name as customer_name,
        tc.phone,
        tor.delivery_date,
        tor.status,
        tor.order_date,
        DATEDIFF(tor.delivery_date, CURDATE()) as days_remaining
      FROM tailor_order tor
      INNER JOIN tailor_customer tc ON tor.customerId = tc.id
      WHERE tor.status != 'DELIVERED'
        AND tor.delivery_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL ${daysAhead} DAY)
      ORDER BY tor.delivery_date ASC
    `;

    return await this.orderRepository.query(query);
  }

  /**
   * 📅 REPORT 8b: OVERDUE ORDERS REPORT
   * Orders past delivery date but not delivered
   */
  async getOverdueOrdersReport(): Promise<any[]> {
    const query = `
      SELECT 
        tor.order_number,
        tc.name as customer_name,
        tc.phone,
        tor.delivery_date,
        tor.status,
        DATEDIFF(CURDATE(), tor.delivery_date) as days_overdue
      FROM tailor_order tor
      INNER JOIN tailor_customer tc ON tor.customerId = tc.id
      WHERE tor.status != 'DELIVERED'
        AND tor.delivery_date < CURDATE()
      ORDER BY days_overdue DESC
    `;

    return await this.orderRepository.query(query);
  }

  /**
   * 🧾 REPORT 9: ORDER DETAIL FINANCIAL REPORT
   * Per-order profitability analysis
   */
  async getOrderFinancialReport(orderId?: number): Promise<any[]> {
    const query = `
      SELECT 
        tor.id as order_id,
        tor.order_number,
        tc.name as customer_name,
        tor.total_price as order_total,
        COALESCE(worker_costs.total_cost, 0) as worker_cost,
        tor.total_price - COALESCE(worker_costs.total_cost, 0) as order_profit,
        ((tor.total_price - COALESCE(worker_costs.total_cost, 0)) / tor.total_price * 100) as profit_margin_percentage
      FROM tailor_order tor
      INNER JOIN tailor_customer tc ON tor.customerId = tc.id
      LEFT JOIN (
        SELECT 
          oi.orderId,
          SUM(ta.rate * oi.quantity) as total_cost
        FROM task_assignment ta
        INNER JOIN order_item oi ON ta.orderItemId = oi.id
        WHERE ta.status = 'COMPLETED'
        GROUP BY oi.orderId
      ) worker_costs ON tor.id = worker_costs.orderId
      WHERE 1=1
        ${orderId ? `AND tor.id = ${orderId}` : ''}
      ORDER BY tor.id DESC
    `;

    return await this.orderRepository.query(query);
  }

  /**
   * 🧾 REPORT 9b: ORDER ITEM LEVEL FINANCIAL BREAKDOWN
   * Detailed breakdown per order item
   */
  async getOrderItemFinancialBreakdown(orderId: number): Promise<any[]> {
    const query = `
      SELECT 
        oi.id as item_id,
        oi.garment_type,
        oi.quantity,
        oi.item_price,
        oi.item_price * oi.quantity as item_total,
        COALESCE(task_costs.total_cost, 0) as worker_cost,
        (oi.item_price * oi.quantity) - COALESCE(task_costs.total_cost, 0) as item_profit
      FROM order_item oi
      LEFT JOIN (
        SELECT 
          ta.orderItemId,
          SUM(ta.rate * oi2.quantity) as total_task_cost
        FROM task_assignment ta
        INNER JOIN order_item oi2 ON ta.orderItemId = oi2.id
        WHERE ta.status = 'COMPLETED'
        GROUP BY ta.orderItemId
      ) task_costs ON oi.id = task_costs.orderItemId
      WHERE oi.orderId = ${orderId}
    `;

    return await this.orderRepository.query(query);
  }

  /**
   * 📈 REPORT 10: TOP CUSTOMERS REPORT
   * Best customers by total spending
   */
  async getTopCustomersReport(limit: number = 20): Promise<any[]> {
    const query = `
      SELECT 
        tc.id as customer_id,
        tc.name as customer_name,
        tc.phone,
        COUNT(DISTINCT tor.id) as total_orders,
        SUM(tor.total_price) as total_spent,
        AVG(tor.total_price) as avg_order_value,
        MAX(tor.order_date) as last_order_date
      FROM tailor_customer tc
      INNER JOIN tailor_order tor ON tc.id = tor.customerId
      WHERE tor.status = 'DELIVERED'
      GROUP BY tc.id, tc.name, tc.phone
      ORDER BY total_spent DESC
      LIMIT ${limit}
    `;

    return await this.orderRepository.query(query);
  }

  /**
   * 📈 BONUS REPORT: TASK TYPE EFFICIENCY REPORT
   * Shows average completion time per task type
   */
  async getTaskEfficiencyReport(): Promise<any[]> {
    const query = `
      SELECT 
        task_type,
        COUNT(*) as total_tasks,
        SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) as completed_tasks,
        ROUND(SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) / COUNT(*) * 100, 2) as completion_rate,
        AVG(TIMESTAMPDIFF(HOUR, assigned_at, completed_at)) as avg_hours_to_complete
      FROM task_assignment
      WHERE completed_at IS NOT NULL
      GROUP BY task_type
      ORDER BY task_type
    `;

    return await this.orderRepository.query(query);
  }

  /**
   * 📈 BONUS REPORT: GARMENT TYPE POPULARITY REPORT
   * Most ordered garment types
   */
  async getGarmentPopularityReport(startDate?: string, endDate?: string): Promise<any[]> {
    const query = `
      SELECT 
        oi.garment_type,
        COUNT(oi.id) as total_orders,
        SUM(oi.quantity) as total_quantity,
        SUM(oi.item_price * oi.quantity) as total_revenue,
        AVG(oi.item_price) as avg_price
      FROM order_item oi
      INNER JOIN tailor_order tor ON oi.orderId = tor.id
      WHERE 1=1
        ${startDate ? `AND tor.order_date >= '${startDate}'` : ''}
        ${endDate ? `AND tor.order_date <= '${endDate}'` : ''}
      GROUP BY oi.garment_type
      ORDER BY total_quantity DESC
    `;

    return await this.orderRepository.query(query);
  }

  /**
   * 📊 DASHBOARD SUMMARY REPORT
   * Quick overview of key metrics for dashboard
   */
  async getDashboardSummary(): Promise<any> {
    // Total counts
    const totals = await this.orderRepository.query(`
      SELECT 
        (SELECT COUNT(*) FROM tailor_customer) as total_customers,
        (SELECT COUNT(*) FROM tailor_order) as total_orders,
        (SELECT COUNT(*) FROM worker WHERE is_active = 1) as active_workers,
        (SELECT COUNT(*) FROM task_assignment WHERE status != 'COMPLETED') as pending_tasks
    `);

    // This month stats
    const thisMonth = await this.orderRepository.query(`
      SELECT 
        COUNT(*) as orders_this_month,
        SUM(total_price) as revenue_this_month
      FROM tailor_order
      WHERE YEAR(order_date) = YEAR(CURDATE())
        AND MONTH(order_date) = MONTH(CURDATE())
    `);

    // Today's stats
    const today = await this.orderRepository.query(`
      SELECT 
        COUNT(*) as orders_today,
        SUM(total_price) as revenue_today
      FROM tailor_order
      WHERE DATE(order_date) = CURDATE()
    `);

    // Overdue count
    const overdue = await this.orderRepository.query(`
      SELECT COUNT(*) as overdue_orders
      FROM tailor_order
      WHERE status != 'DELIVERED'
        AND delivery_date < CURDATE()
    `);

    return {
      totals: totals[0],
      this_month: thisMonth[0],
      today: today[0],
      overdue: overdue[0]
    };
  }
}
