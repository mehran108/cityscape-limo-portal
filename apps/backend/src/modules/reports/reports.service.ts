import { Injectable } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';

@Injectable()
export class ReportsService {
  constructor(private readonly firebase: FirebaseService) {}

  private toDate(val: any): Date | null {
    if (!val) return null;
    return val?.toDate?.() ?? new Date(val);
  }

  // Helper: get all docs from a collection with optional date filter
  private async getDateFiltered(collection: string, dateField: string, startDate?: string, endDate?: string): Promise<any[]> {
    let query: any = this.firebase.collection(collection);
    if (startDate) query = query.where(dateField, '>=', new Date(startDate));
    if (endDate) query = query.where(dateField, '<=', new Date(endDate));
    const snap = await query.get();
    return snap.docs.map((d: any) => ({ id: d.id, ...d.data() }));
  }

  async getSalesReport(startDate?: string, endDate?: string): Promise<any[]> {
    const orders = await this.getDateFiltered('tailor_orders', 'order_date', startDate, endDate);
    // Group by ISO week
    const weeks: Record<string, any> = {};
    for (const order of orders) {
      const d = this.toDate(order.order_date) ?? new Date();
      const monday = new Date(d); monday.setDate(d.getDate() - d.getDay() + 1);
      const sunday = new Date(monday); sunday.setDate(monday.getDate() + 6);
      const key = monday.toISOString().slice(0, 10);
      if (!weeks[key]) weeks[key] = { week_start: key, week_end: sunday.toISOString().slice(0, 10),
        total_orders: 0, total_sales: 0, total_advance: 0 };
      weeks[key].total_orders++;
      weeks[key].total_sales += Number(order.total_price ?? 0);
      weeks[key].total_advance += Number(order.advance_paid ?? 0);
    }
    return Object.values(weeks)
      .map(w => ({ ...w, total_balance: w.total_sales - w.total_advance }))
      .sort((a, b) => b.week_start.localeCompare(a.week_start));
  }

  async getMonthlySalesReport(year?: number): Promise<any[]> {
    let query: any = this.firebase.collection('tailor_orders');
    if (year) {
      query = query.where('order_date', '>=', new Date(`${year}-01-01`))
                   .where('order_date', '<=', new Date(`${year}-12-31`));
    }
    const snap = await query.get();
    const months: Record<string, any> = {};
    snap.docs.forEach((d: any) => {
      const order = d.data();
      const date = this.toDate(order.order_date) ?? new Date();
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (!months[key]) months[key] = { year: date.getFullYear(), month: date.getMonth() + 1,
        month_year: key, total_orders: 0, total_sales: 0, total_advance: 0 };
      months[key].total_orders++;
      months[key].total_sales += Number(order.total_price ?? 0);
      months[key].total_advance += Number(order.advance_paid ?? 0);
    });
    return Object.values(months)
      .map(m => ({ ...m, total_balance: m.total_sales - m.total_advance }))
      .sort((a, b) => b.month_year.localeCompare(a.month_year));
  }

  async getCustomerDueReport(): Promise<any[]> {
    const customersSnap = await this.firebase.collection('tailor_customers').get();
    const results: any[] = [];

    for (const custDoc of customersSnap.docs) {
      const customer = { id: custDoc.id, ...custDoc.data() } as any;
      const ordersSnap = await this.firebase.collection('tailor_orders')
        .where('customer_id', '==', customer.id).get();
      const orders = ordersSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any[];

      const totalOrderAmount = orders.reduce((sum, o) => sum + Number(o.total_price ?? 0), 0);
      const totalAdvance = orders.reduce((sum, o) => sum + Number(o.advance_paid ?? 0), 0);

      let additionalPaid = 0;
      for (const order of orders) {
        const paySnap = await this.firebase.collection('customer_payments')
          .where('order_id', '==', order.id).get();
        additionalPaid += paySnap.docs.reduce((sum, p) => sum + Number(p.data().amount ?? 0), 0);
      }

      const totalPaid = totalAdvance + additionalPaid;
      const balance_due = totalOrderAmount - totalPaid;
      if (balance_due > 0.01) {
        results.push({ customer_id: customer.id, customer_name: customer.name,
          phone: customer.phone, total_order_amount: totalOrderAmount, total_paid: totalPaid, balance_due });
      }
    }
    return results.sort((a, b) => b.balance_due - a.balance_due);
  }

  async getWorkerEarningsReport(startDate?: string, endDate?: string, workerId?: string): Promise<any[]> {
    let query: any = this.firebase.collection('task_assignments').where('status', '==', 'COMPLETED');
    if (startDate) query = query.where('completed_at', '>=', new Date(startDate));
    if (endDate) query = query.where('completed_at', '<=', new Date(endDate));
    const snap = await query.get();

    const byWorker: Record<string, any> = {};
    for (const doc of snap.docs) {
      const t = doc.data() as any;
      if (workerId && t.worker_id !== workerId) continue;
      if (!byWorker[t.worker_id]) {
        const wDoc = await this.firebase.collection('workers').doc(t.worker_id).get();
        byWorker[t.worker_id] = { worker_id: t.worker_id,
          worker_name: wDoc.exists ? (wDoc.data() as any).name : 'Unknown',
          phone: wDoc.exists ? (wDoc.data() as any).phone : '',
          tasks_completed: 0, total_earnings: 0 };
      }
      byWorker[t.worker_id].tasks_completed++;
      byWorker[t.worker_id].total_earnings += Number(t.rate ?? 0);
    }
    return Object.values(byWorker).sort((a, b) => b.total_earnings - a.total_earnings);
  }

  async getWorkerPaymentDueReport(): Promise<any[]> {
    const workersSnap = await this.firebase.collection('workers').where('is_active', '==', true).get();
    const results: any[] = [];

    for (const wDoc of workersSnap.docs) {
      const worker = { id: wDoc.id, ...wDoc.data() } as any;
      const assignSnap = await this.firebase.collection('task_assignments')
        .where('worker_id', '==', worker.id).where('status', '==', 'COMPLETED').get();
      const totalEarned = assignSnap.docs.reduce((sum, d) => sum + Number(d.data().rate ?? 0), 0);

      const paySnap = await this.firebase.collection('worker_payments')
        .where('worker_id', '==', worker.id).get();
      const totalPaid = paySnap.docs.reduce((sum, d) => sum + Number(d.data().amount ?? 0), 0);

      const balance_due = totalEarned - totalPaid;
      if (balance_due > 0) {
        results.push({ worker_id: worker.id, worker_name: worker.name, phone: worker.phone,
          total_earned: totalEarned, total_paid: totalPaid, balance_due });
      }
    }
    return results.sort((a, b) => b.balance_due - a.balance_due);
  }

  async getPendingWorkReport(): Promise<any[]> {
    const snap = await this.firebase.collection('task_assignments')
      .where('status', 'in', ['ASSIGNED', 'IN_PROGRESS']).get();
    const results: any[] = [];

    for (const doc of snap.docs) {
      const t = doc.data() as any;
      const [itemDoc, workerDoc] = await Promise.all([
        this.firebase.collection('order_items').doc(t.order_item_id).get(),
        this.firebase.collection('workers').doc(t.worker_id).get(),
      ]);
      const item = itemDoc.exists ? itemDoc.data() as any : null;
      const worker = workerDoc.exists ? workerDoc.data() as any : null;

      const orderDoc = item?.order_id ? await this.firebase.collection('tailor_orders').doc(item.order_id).get() : null;
      const order = orderDoc?.exists ? orderDoc.data() as any : null;
      const custDoc = order?.customer_id ? await this.firebase.collection('tailor_customers').doc(order.customer_id).get() : null;
      const customer = custDoc?.exists ? custDoc.data() as any : null;

      results.push({ order_number: order?.order_number, customer_name: customer?.name,
        customer_phone: customer?.phone, garment_type: item?.garment_type,
        quantity: item?.quantity, task_type: t.task_type, worker_name: worker?.name,
        task_status: t.status, assigned_at: this.toDate(t.assigned_at),
        delivery_date: this.toDate(order?.delivery_date) });
    }
    return results.sort((a, b) => (a.delivery_date?.getTime() ?? 0) - (b.delivery_date?.getTime() ?? 0));
  }

  async getOrderStatusSummary(): Promise<any[]> {
    const statuses = ['BOOKED', 'CUTTING', 'STITCHING', 'FINISHING', 'READY', 'DELIVERED'];
    const snaps = await Promise.all(statuses.map(s =>
      this.firebase.collection('tailor_orders').where('status', '==', s).get()));
    return statuses.map((status, i) => ({
      status,
      total_orders: snaps[i].size,
      total_value: snaps[i].docs.reduce((sum, d) => sum + Number(d.data().total_price ?? 0), 0),
    }));
  }

  async getProfitLossReport(startDate?: string, endDate?: string): Promise<any> {
    const [cpDocs, wpDocs, expDocs] = await Promise.all([
      this.getDateFiltered('customer_payments', 'payment_date', startDate, endDate),
      this.getDateFiltered('worker_payments', 'payment_date', startDate, endDate),
      this.getDateFiltered('expenses', 'expense_date', startDate, endDate),
    ]);
    const customer_payments = cpDocs.reduce((sum, d) => sum + Number(d.amount ?? 0), 0);
    const worker_payments = wpDocs.reduce((sum, d) => sum + Number(d.amount ?? 0), 0);
    const expenses = expDocs.reduce((sum, d) => sum + Number(d.amount ?? 0), 0);
    return { customer_payments, worker_payments, expenses,
      net_profit: customer_payments - worker_payments - expenses };
  }

  async getDetailedProfitLossReport(startDate?: string, endDate?: string): Promise<any> {
    const summary = await this.getProfitLossReport(startDate, endDate);
    const expDocs = await this.getDateFiltered('expenses', 'expense_date', startDate, endDate);
    const expByCategory: Record<string, any> = {};
    expDocs.forEach(e => {
      if (!expByCategory[e.category]) expByCategory[e.category] = { category: e.category, total: 0, count: 0 };
      expByCategory[e.category].total += Number(e.amount ?? 0);
      expByCategory[e.category].count++;
    });
    const expense_breakdown = Object.values(expByCategory).sort((a, b) => b.total - a.total);

    const wpDocs = await this.getDateFiltered('worker_payments', 'payment_date', startDate, endDate);
    const byWorker: Record<string, any> = {};
    for (const wp of wpDocs) {
      if (!byWorker[wp.worker_id]) {
        const wDoc = await this.firebase.collection('workers').doc(wp.worker_id).get();
        byWorker[wp.worker_id] = { worker_name: wDoc.exists ? (wDoc.data() as any).name : 'Unknown',
          total_paid: 0, payment_count: 0 };
      }
      byWorker[wp.worker_id].total_paid += Number(wp.amount ?? 0);
      byWorker[wp.worker_id].payment_count++;
    }
    const top_workers_paid = Object.values(byWorker).sort((a, b) => b.total_paid - a.total_paid).slice(0, 10);
    return { summary, expense_breakdown, top_workers_paid };
  }

  async getDeliveryScheduleReport(daysAhead = 7): Promise<any[]> {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const future = new Date(today); future.setDate(today.getDate() + daysAhead);

    const snap = await this.firebase.collection('tailor_orders')
      .where('delivery_date', '>=', today)
      .where('delivery_date', '<=', future)
      .orderBy('delivery_date').get();

    const results: any[] = [];
    for (const doc of snap.docs) {
      const order = { id: doc.id, ...doc.data() } as any;
      if (order.status === 'DELIVERED') continue;
      const custDoc = order.customer_id
        ? await this.firebase.collection('tailor_customers').doc(order.customer_id).get() : null;
      const customer = custDoc?.exists ? custDoc.data() as any : { name: 'Unknown', phone: '' };
      const deliveryDate = this.toDate(order.delivery_date);
      results.push({ order_number: order.order_number, customer_name: customer.name, phone: customer.phone,
        delivery_date: deliveryDate, status: order.status, order_date: this.toDate(order.order_date),
        days_remaining: deliveryDate ? Math.ceil((deliveryDate.getTime() - today.getTime()) / 86400000) : null });
    }
    return results;
  }

  async getOverdueOrdersReport(): Promise<any[]> {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const snap = await this.firebase.collection('tailor_orders')
      .where('delivery_date', '<', today).get();
    const results: any[] = [];
    for (const doc of snap.docs) {
      const order = { id: doc.id, ...doc.data() } as any;
      if (order.status === 'DELIVERED') continue;
      const custDoc = order.customer_id
        ? await this.firebase.collection('tailor_customers').doc(order.customer_id).get() : null;
      const customer = custDoc?.exists ? custDoc.data() as any : { name: 'Unknown', phone: '' };
      const deliveryDate = this.toDate(order.delivery_date);
      results.push({ order_number: order.order_number, customer_name: customer.name, phone: customer.phone,
        delivery_date: deliveryDate, status: order.status,
        days_overdue: deliveryDate ? Math.ceil((today.getTime() - deliveryDate.getTime()) / 86400000) : null });
    }
    return results.sort((a, b) => (b.days_overdue ?? 0) - (a.days_overdue ?? 0));
  }

  async getOrderFinancialReport(orderId?: string): Promise<any[]> {
    const snap = orderId
      ? await this.firebase.collection('tailor_orders').where('__name__', '==', orderId).get()
      : await this.firebase.collection('tailor_orders').orderBy('created_at', 'desc').get();

    const results: any[] = [];
    for (const doc of snap.docs) {
      const order = { id: doc.id, ...doc.data() } as any;
      const custDoc = order.customer_id
        ? await this.firebase.collection('tailor_customers').doc(order.customer_id).get() : null;
      const customer = custDoc?.exists ? custDoc.data() as any : { name: 'Unknown' };

      const itemsSnap = await this.firebase.collection('order_items')
        .where('order_id', '==', order.id).get();
      let workerCost = 0;
      for (const itemDoc of itemsSnap.docs) {
        const taskSnap = await this.firebase.collection('task_assignments')
          .where('order_item_id', '==', itemDoc.id).where('status', '==', 'COMPLETED').get();
        workerCost += taskSnap.docs.reduce((sum, t) => sum + Number(t.data().rate ?? 0), 0);
      }

      const totalPrice = Number(order.total_price ?? 0);
      const orderProfit = totalPrice - workerCost;
      results.push({ order_id: order.id, order_number: order.order_number,
        customer_name: customer.name, order_total: totalPrice, worker_cost: workerCost,
        order_profit: orderProfit,
        profit_margin_percentage: totalPrice > 0 ? (orderProfit / totalPrice) * 100 : 0 });
    }
    return results;
  }

  async getOrderItemFinancialBreakdown(orderId: string): Promise<any[]> {
    const itemsSnap = await this.firebase.collection('order_items')
      .where('order_id', '==', orderId).get();
    const results: any[] = [];
    for (const itemDoc of itemsSnap.docs) {
      const item = { id: itemDoc.id, ...itemDoc.data() } as any;
      const taskSnap = await this.firebase.collection('task_assignments')
        .where('order_item_id', '==', item.id).where('status', '==', 'COMPLETED').get();
      const workerCost = taskSnap.docs.reduce((sum, t) => sum + Number(t.data().rate ?? 0), 0);
      const itemTotal = Number(item.item_price ?? 0) * Number(item.quantity ?? 1);
      results.push({ item_id: item.id, garment_type: item.garment_type, quantity: item.quantity,
        item_price: item.item_price, item_total: itemTotal, worker_cost: workerCost,
        item_profit: itemTotal - workerCost });
    }
    return results;
  }

  async getTopCustomersReport(limit = 20): Promise<any[]> {
    const snap = await this.firebase.collection('tailor_orders')
      .where('status', '==', 'DELIVERED').get();
    const byCustomer: Record<string, any> = {};
    for (const doc of snap.docs) {
      const order = doc.data() as any;
      const cid = order.customer_id;
      if (!cid) continue;
      if (!byCustomer[cid]) {
        const custDoc = await this.firebase.collection('tailor_customers').doc(cid).get();
        byCustomer[cid] = { customer_id: cid,
          customer_name: custDoc.exists ? (custDoc.data() as any).name : 'Unknown',
          phone: custDoc.exists ? (custDoc.data() as any).phone : '',
          total_orders: 0, total_spent: 0, last_order_date: null };
      }
      byCustomer[cid].total_orders++;
      byCustomer[cid].total_spent += Number(order.total_price ?? 0);
      const orderDate = this.toDate(order.order_date);
      if (orderDate && (!byCustomer[cid].last_order_date || orderDate > byCustomer[cid].last_order_date)) {
        byCustomer[cid].last_order_date = orderDate;
      }
    }
    return Object.values(byCustomer)
      .map(c => ({ ...c, avg_order_value: c.total_orders > 0 ? c.total_spent / c.total_orders : 0 }))
      .sort((a, b) => b.total_spent - a.total_spent)
      .slice(0, limit);
  }

  async getTaskEfficiencyReport(): Promise<any[]> {
    const snap = await this.firebase.collection('task_assignments')
      .where('completed_at', '!=', null).get();
    const byType: Record<string, any> = {};
    snap.docs.forEach(doc => {
      const t = doc.data() as any;
      if (!byType[t.task_type]) byType[t.task_type] = { task_type: t.task_type, total_tasks: 0,
        completed_tasks: 0, total_hours: 0 };
      byType[t.task_type].total_tasks++;
      if (t.status === 'COMPLETED') {
        byType[t.task_type].completed_tasks++;
        const assigned = this.toDate(t.assigned_at);
        const completed = this.toDate(t.completed_at);
        if (assigned && completed) {
          byType[t.task_type].total_hours += (completed.getTime() - assigned.getTime()) / 3600000;
        }
      }
    });
    return Object.values(byType).map(t => ({
      ...t,
      completion_rate: t.total_tasks > 0 ? (t.completed_tasks / t.total_tasks) * 100 : 0,
      avg_hours_to_complete: t.completed_tasks > 0 ? t.total_hours / t.completed_tasks : 0,
    })).sort((a, b) => a.task_type.localeCompare(b.task_type));
  }

  async getGarmentPopularityReport(startDate?: string, endDate?: string): Promise<any[]> {
    const orders = await this.getDateFiltered('tailor_orders', 'order_date', startDate, endDate);
    const orderIds = orders.map(o => o.id);
    if (!orderIds.length) return [];

    const byGarment: Record<string, any> = {};
    // Firestore 'in' queries support max 30 items; batch if needed
    const chunks: string[][] = [];
    for (let i = 0; i < orderIds.length; i += 30) chunks.push(orderIds.slice(i, i + 30));

    for (const chunk of chunks) {
      const itemsSnap = await this.firebase.collection('order_items')
        .where('order_id', 'in', chunk).get();
      itemsSnap.docs.forEach(doc => {
        const item = doc.data() as any;
        if (!byGarment[item.garment_type]) byGarment[item.garment_type] = {
          garment_type: item.garment_type, total_orders: 0, total_quantity: 0,
          total_revenue: 0, prices: [] };
        byGarment[item.garment_type].total_orders++;
        byGarment[item.garment_type].total_quantity += Number(item.quantity ?? 1);
        byGarment[item.garment_type].total_revenue += Number(item.item_price ?? 0) * Number(item.quantity ?? 1);
        byGarment[item.garment_type].prices.push(Number(item.item_price ?? 0));
      });
    }
    return Object.values(byGarment)
      .map(g => ({ ...g, avg_price: g.prices.length > 0 ? g.prices.reduce((s: number, p: number) => s + p, 0) / g.prices.length : 0, prices: undefined }))
      .sort((a, b) => b.total_quantity - a.total_quantity);
  }

  async getDashboardSummary(): Promise<any> {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);

    const [custSnap, orderSnap, workerSnap, taskSnap,
           monthOrderSnap, todayOrderSnap, overdueSnap] = await Promise.all([
      this.firebase.collection('tailor_customers').get(),
      this.firebase.collection('tailor_orders').get(),
      this.firebase.collection('workers').where('is_active', '==', true).get(),
      this.firebase.collection('task_assignments').where('status', 'in', ['ASSIGNED', 'IN_PROGRESS']).get(),
      this.firebase.collection('tailor_orders').where('order_date', '>=', startOfMonth).get(),
      this.firebase.collection('tailor_orders').where('order_date', '>=', today).where('order_date', '<', tomorrow).get(),
      this.firebase.collection('tailor_orders').where('delivery_date', '<', today).get(),
    ]);

    const revenue_this_month = monthOrderSnap.docs.reduce((sum, d) => sum + Number(d.data().total_price ?? 0), 0);
    const revenue_today = todayOrderSnap.docs.reduce((sum, d) => sum + Number(d.data().total_price ?? 0), 0);
    const overdue_orders = overdueSnap.docs.filter(d => d.data().status !== 'DELIVERED').length;

    return {
      totals: { total_customers: custSnap.size, total_orders: orderSnap.size,
        active_workers: workerSnap.size, pending_tasks: taskSnap.size },
      this_month: { orders_this_month: monthOrderSnap.size, revenue_this_month },
      today: { orders_today: todayOrderSnap.size, revenue_today },
      overdue: { overdue_orders },
    };
  }
}
