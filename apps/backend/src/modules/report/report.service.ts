import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, In } from 'typeorm';
import { TailorOrder, OrderStatus } from '../tailor-order/tailor-order';
import { TaskAssignment, TaskStatus } from '../task-assignment/task-assignment';
import { WorkerPayment } from '../worker-payment/worker-payment';
import { CustomerPayment } from '../customer-payment/customer-payment';
import { Expense } from '../expense/expense';
import { Worker } from '../worker/worker';

@Injectable()
export class ReportService {
  constructor(
    @InjectRepository(TailorOrder)
    private readonly orderRepository: Repository<TailorOrder>,
    @InjectRepository(TaskAssignment)
    private readonly assignmentRepository: Repository<TaskAssignment>,
    @InjectRepository(WorkerPayment)
    private readonly workerPaymentRepository: Repository<WorkerPayment>,
    @InjectRepository(CustomerPayment)
    private readonly customerPaymentRepository: Repository<CustomerPayment>,
    @InjectRepository(Expense)
    private readonly expenseRepository: Repository<Expense>,
    @InjectRepository(Worker)
    private readonly workerRepository: Repository<Worker>
  ) {}

  async getWorkerEarningsReport(startDate: Date, endDate: Date): Promise<any[]> {
    const workers = await this.workerRepository.find({
      relations: ['assignments', 'payments']
    });

    const report = await Promise.all(
      workers.map(async (worker) => {
        // Get completed tasks in date range
        const completedTasks = await this.assignmentRepository.find({
          where: {
            worker: { id: worker.id },
            status: TaskStatus.COMPLETED,
            completed_at: Between(startDate, endDate)
          }
        });

        const totalEarned = completedTasks.reduce(
          (sum, task) => sum + Number(task.rate),
          0
        );

        // Get payments in date range
        const payments = await this.workerPaymentRepository.find({
          where: {
            worker: { id: worker.id },
            payment_date: Between(startDate, endDate)
          }
        });

        const totalPaid = payments.reduce(
          (sum, payment) => sum + Number(payment.amount),
          0
        );

        return {
          workerId: worker.id,
          workerName: worker.name,
          tasksCompleted: completedTasks.length,
          totalEarned,
          totalPaid,
          pending: totalEarned - totalPaid
        };
      })
    );

    return report.filter(r => r.tasksCompleted > 0 || r.totalPaid > 0);
  }

  async getOrderProfitReport(startDate: Date, endDate: Date): Promise<any[]> {
    const orders = await this.orderRepository.find({
      where: {
        created_at: Between(startDate, endDate)
      },
      relations: ['customer', 'items', 'items.task_assignments', 'payments']
    });

    return orders.map(order => {
      // Calculate total labor cost
      const laborCost = order.items.reduce((sum, item) => {
        const taskCost = item.task_assignments
          .filter(t => t.status === TaskStatus.COMPLETED)
          .reduce((tSum, task) => tSum + Number(task.rate), 0);
        return sum + taskCost;
      }, 0);

      // Calculate total payments received
      const totalReceived = order.payments.reduce(
        (sum, payment) => sum + Number(payment.amount),
        0
      );

      const profit = Number(order.total_price) - laborCost;
      const balance = Number(order.total_price) - totalReceived;

      return {
        orderId: order.id,
        orderNumber: order.order_number,
        customerName: order.customer.name,
        orderDate: order.created_at,
        deliveryDate: order.delivery_date,
        totalPrice: Number(order.total_price),
        laborCost,
        profit,
        profitMargin: order.total_price > 0 ? (profit / Number(order.total_price)) * 100 : 0,
        totalReceived,
        balance,
        status: order.status
      };
    });
  }

  async getRevenueReport(startDate: Date, endDate: Date): Promise<any> {
    // Customer payments (revenue)
    const customerPayments = await this.customerPaymentRepository.find({
      where: {
        payment_date: Between(startDate, endDate)
      }
    });

    const totalRevenue = customerPayments.reduce(
      (sum, payment) => sum + Number(payment.amount),
      0
    );

    // Worker payments (labor expense)
    const workerPayments = await this.workerPaymentRepository.find({
      where: {
        payment_date: Between(startDate, endDate)
      }
    });

    const totalLaborCost = workerPayments.reduce(
      (sum, payment) => sum + Number(payment.amount),
      0
    );

    // Other expenses
    const expenses = await this.expenseRepository.find({
      where: {
        expense_date: Between(startDate, endDate)
      }
    });

    const totalExpenses = expenses.reduce(
      (sum, expense) => sum + Number(expense.amount),
      0
    );

    const netProfit = totalRevenue - totalLaborCost - totalExpenses;

    return {
      startDate,
      endDate,
      totalRevenue,
      totalLaborCost,
      totalExpenses,
      totalCosts: totalLaborCost + totalExpenses,
      netProfit,
      profitMargin: totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0
    };
  }

  async getPendingOrdersReport(): Promise<any[]> {
    const orders = await this.orderRepository.find({
      where: {
        status: In([OrderStatus.BOOKED, OrderStatus.CUTTING, OrderStatus.STITCHING, OrderStatus.FINISHING, OrderStatus.READY])
      },
      relations: ['customer', 'items', 'items.task_assignments', 'payments'],
      order: { delivery_date: 'ASC' }
    });

    return orders.map(order => {
      const totalPaid = order.payments.reduce(
        (sum, payment) => sum + Number(payment.amount),
        0
      );

      const completedTasks = order.items.reduce((sum, item) => {
        return sum + item.task_assignments.filter(t => t.status === TaskStatus.COMPLETED).length;
      }, 0);

      const totalTasks = order.items.reduce((sum, item) => {
        return sum + item.task_assignments.length;
      }, 0);

      const daysUntilDelivery = Math.ceil(
        (new Date(order.delivery_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
      );

      return {
        orderId: order.id,
        orderNumber: order.order_number,
        customerName: order.customer.name,
        customerPhone: order.customer.phone,
        deliveryDate: order.delivery_date,
        daysUntilDelivery,
        status: order.status,
        totalPrice: Number(order.total_price),
        totalPaid,
        balance: Number(order.total_price) - totalPaid,
        completedTasks,
        totalTasks,
        progress: totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0
      };
    });
  }

  async getDashboardSummary(): Promise<any> {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    // Current month revenue
    const monthRevenue = await this.getRevenueReport(startOfMonth, endOfMonth);

    // Pending orders count
    const pendingOrders = await this.orderRepository.count({
      where: {
        status: In([OrderStatus.BOOKED, OrderStatus.CUTTING, OrderStatus.STITCHING, OrderStatus.FINISHING, OrderStatus.READY])
      }
    });

    // Active workers
    const activeWorkers = await this.workerRepository.count({
      where: { is_active: true }
    });

    // Orders this month
    const ordersThisMonth = await this.orderRepository.count({
      where: {
        created_at: Between(startOfMonth, endOfMonth)
      }
    });

    return {
      monthRevenue: monthRevenue.totalRevenue,
      monthProfit: monthRevenue.netProfit,
      pendingOrders,
      activeWorkers,
      ordersThisMonth,
      month: today.toLocaleString('default', { month: 'long', year: 'numeric' })
    };
  }
}
