import { Injectable } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { OrderStatus } from '../tailor-order/tailor-order';
import { TaskStatus } from '../task-assignment/task-assignment';

@Injectable()
export class ReportService {
  constructor(private readonly firebase: FirebaseService) {}

  async getWorkerEarningsReport(startDate: Date, endDate: Date): Promise<any[]> {
    const workersSnap = await this.firebase.collection('workers').where('is_active', '==', true).get();
    const workers = workersSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any[];

    const report = await Promise.all(workers.map(async (worker) => {
      const assignSnap = await this.firebase.collection('task_assignments')
        .where('worker_id', '==', worker.id)
        .where('status', '==', TaskStatus.COMPLETED)
        .where('completed_at', '>=', startDate)
        .where('completed_at', '<=', endDate).get();
      const completedTasks = assignSnap.docs.map(d => d.data());
      const totalEarned = completedTasks.reduce((sum, t: any) => sum + Number(t.rate), 0);

      const paySnap = await this.firebase.collection('worker_payments')
        .where('worker_id', '==', worker.id)
        .where('payment_date', '>=', startDate)
        .where('payment_date', '<=', endDate).get();
      const totalPaid = paySnap.docs.reduce((sum, d) => sum + Number(d.data().amount), 0);

      return { workerId: worker.id, workerName: worker.name,
        tasksCompleted: completedTasks.length, totalEarned, totalPaid, pending: totalEarned - totalPaid };
    }));

    return report.filter(r => r.tasksCompleted > 0 || r.totalPaid > 0);
  }

  async getOrderProfitReport(startDate: Date, endDate: Date): Promise<any[]> {
    const ordersSnap = await this.firebase.collection('tailor_orders')
      .where('created_at', '>=', startDate).where('created_at', '<=', endDate).get();

    return Promise.all(ordersSnap.docs.map(async (d) => {
      const order = { id: d.id, ...d.data() } as any;

      const custDoc = order.customer_id
        ? await this.firebase.collection('tailor_customers').doc(order.customer_id).get() : null;
      const customer = custDoc?.exists ? custDoc.data() : { name: 'Unknown' };

      const itemsSnap = await this.firebase.collection('order_items')
        .where('order_id', '==', order.id).get();
      const items = itemsSnap.docs.map(i => ({ id: i.id, ...i.data() })) as any[];

      const allTaskIds = items.map(i => i.id);
      let laborCost = 0;
      for (const itemId of allTaskIds) {
        const taskSnap = await this.firebase.collection('task_assignments')
          .where('order_item_id', '==', itemId)
          .where('status', '==', TaskStatus.COMPLETED).get();
        laborCost += taskSnap.docs.reduce((sum, t) => sum + Number(t.data().rate), 0);
      }

      const paySnap = await this.firebase.collection('customer_payments')
        .where('order_id', '==', order.id).get();
      const totalReceived = paySnap.docs.reduce((sum, p) => sum + Number(p.data().amount), 0);

      const profit = Number(order.total_price) - laborCost;
      const balance = Number(order.total_price) - totalReceived;

      return { orderId: order.id, orderNumber: order.order_number, customerName: (customer as any).name,
        orderDate: order.created_at?.toDate?.() ?? order.created_at,
        deliveryDate: order.delivery_date?.toDate?.() ?? order.delivery_date,
        totalPrice: Number(order.total_price), laborCost, profit,
        profitMargin: order.total_price > 0 ? (profit / Number(order.total_price)) * 100 : 0,
        totalReceived, balance, status: order.status };
    }));
  }

  async getRevenueReport(startDate: Date, endDate: Date): Promise<any> {
    const cpSnap = await this.firebase.collection('customer_payments')
      .where('payment_date', '>=', startDate).where('payment_date', '<=', endDate).get();
    const totalRevenue = cpSnap.docs.reduce((sum, d) => sum + Number(d.data().amount), 0);

    const wpSnap = await this.firebase.collection('worker_payments')
      .where('payment_date', '>=', startDate).where('payment_date', '<=', endDate).get();
    const totalLaborCost = wpSnap.docs.reduce((sum, d) => sum + Number(d.data().amount), 0);

    const expSnap = await this.firebase.collection('expenses')
      .where('expense_date', '>=', startDate).where('expense_date', '<=', endDate).get();
    const totalExpenses = expSnap.docs.reduce((sum, d) => sum + Number(d.data().amount), 0);

    const netProfit = totalRevenue - totalLaborCost - totalExpenses;
    return { startDate, endDate, totalRevenue, totalLaborCost, totalExpenses,
      totalCosts: totalLaborCost + totalExpenses, netProfit,
      profitMargin: totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0 };
  }

  async getPendingOrdersReport(): Promise<any[]> {
    const pendingStatuses = [OrderStatus.BOOKED, OrderStatus.CUTTING, OrderStatus.STITCHING,
      OrderStatus.FINISHING, OrderStatus.READY];
    const snaps = await Promise.all(
      pendingStatuses.map(s => this.firebase.collection('tailor_orders').where('status', '==', s).get()));
    const orderDocs = snaps.flatMap(snap => snap.docs.map(d => ({ id: d.id, ...d.data() }))) as any[];
    orderDocs.sort((a, b) => {
      const aDate = a.delivery_date?.toDate?.() ?? new Date(a.delivery_date);
      const bDate = b.delivery_date?.toDate?.() ?? new Date(b.delivery_date);
      return aDate.getTime() - bDate.getTime();
    });

    return Promise.all(orderDocs.map(async (order) => {
      const custDoc = order.customer_id
        ? await this.firebase.collection('tailor_customers').doc(order.customer_id).get() : null;
      const customer = custDoc?.exists ? custDoc.data() : { name: 'Unknown', phone: '' };

      const paySnap = await this.firebase.collection('customer_payments')
        .where('order_id', '==', order.id).get();
      const totalPaid = paySnap.docs.reduce((sum, p) => sum + Number(p.data().amount), 0);

      const itemsSnap = await this.firebase.collection('order_items')
        .where('order_id', '==', order.id).get();
      const itemIds = itemsSnap.docs.map(i => i.id);
      let completedTasks = 0, totalTasks = 0;
      for (const itemId of itemIds) {
        const taskSnap = await this.firebase.collection('task_assignments')
          .where('order_item_id', '==', itemId).get();
        totalTasks += taskSnap.size;
        completedTasks += taskSnap.docs.filter(t => t.data().status === TaskStatus.COMPLETED).length;
      }

      const deliveryDate = order.delivery_date?.toDate?.() ?? new Date(order.delivery_date);
      const daysUntilDelivery = Math.ceil((deliveryDate.getTime() - Date.now()) / 86400000);

      return { orderId: order.id, orderNumber: order.order_number,
        customerName: (customer as any).name, customerPhone: (customer as any).phone,
        deliveryDate, daysUntilDelivery, status: order.status,
        totalPrice: Number(order.total_price), totalPaid,
        balance: Number(order.total_price) - totalPaid, completedTasks, totalTasks,
        progress: totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0 };
    }));
  }

  async getDashboardSummary(): Promise<any> {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59);

    const monthRevenue = await this.getRevenueReport(startOfMonth, endOfMonth);

    const pendingStatuses = [OrderStatus.BOOKED, OrderStatus.CUTTING, OrderStatus.STITCHING,
      OrderStatus.FINISHING, OrderStatus.READY];
    const pendingSnaps = await Promise.all(
      pendingStatuses.map(s => this.firebase.collection('tailor_orders').where('status', '==', s).get()));
    const pendingOrders = pendingSnaps.reduce((sum, snap) => sum + snap.size, 0);

    const workersSnap = await this.firebase.collection('workers').where('is_active', '==', true).get();
    const activeWorkers = workersSnap.size;

    const ordersSnap = await this.firebase.collection('tailor_orders')
      .where('created_at', '>=', startOfMonth).where('created_at', '<=', endOfMonth).get();
    const ordersThisMonth = ordersSnap.size;

    return { monthRevenue: monthRevenue.totalRevenue, monthProfit: monthRevenue.netProfit,
      pendingOrders, activeWorkers, ordersThisMonth,
      month: today.toLocaleString('default', { month: 'long', year: 'numeric' }) };
  }
}
