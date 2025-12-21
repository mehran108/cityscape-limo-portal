# 📊 Reports Module - API Documentation

## Overview
Complete reporting system for the Tailor Management System with 15+ production-ready reports.

---

## Base URL
```
http://localhost:3000/api/reports
```

---

## 📋 Available Reports

### 1. Daily Sales Report
**Endpoint:** `GET /reports/sales`

**Description:** Shows daily sales metrics with order counts and revenue.

**Query Parameters:**
- `startDate` (optional): YYYY-MM-DD format
- `endDate` (optional): YYYY-MM-DD format

**Response:**
```json
[
  {
    "date": "2025-12-21",
    "total_orders": 15,
    "total_sales": 45000.00,
    "total_advance": 25000.00,
    "total_balance": 20000.00
  }
]
```

**Example:**
```bash
GET /reports/sales?startDate=2025-12-01&endDate=2025-12-31
```

---

### 2. Monthly Sales Report
**Endpoint:** `GET /reports/sales/monthly`

**Description:** Aggregated monthly sales summary.

**Query Parameters:**
- `year` (optional): Year to filter (e.g., 2025)

**Response:**
```json
[
  {
    "year": 2025,
    "month": 12,
    "month_year": "2025-12",
    "total_orders": 150,
    "total_sales": 450000.00,
    "total_advance": 250000.00,
    "total_balance": 200000.00
  }
]
```

---

### 3. Customer Due Report
**Endpoint:** `GET /reports/customer-dues`

**Description:** Lists customers with pending payment balances.

**Response:**
```json
[
  {
    "customer_id": 5,
    "customer_name": "Ahmed Khan",
    "phone": "03001234567",
    "total_order_amount": 15000.00,
    "total_paid": 8000.00,
    "balance_due": 7000.00
  }
]
```

---

### 4. Worker Earnings Report
**Endpoint:** `GET /reports/worker-earnings`

**Description:** Shows worker earnings from completed tasks.

**Query Parameters:**
- `startDate` (optional): YYYY-MM-DD format
- `endDate` (optional): YYYY-MM-DD format
- `workerId` (optional): Filter by specific worker

**Response:**
```json
[
  {
    "worker_id": 3,
    "worker_name": "Hassan Ali",
    "worker_phone": "03009876543",
    "total_tasks_completed": 45,
    "total_earning": 22500.00
  }
]
```

---

### 5. Worker Payment Due Report
**Endpoint:** `GET /reports/worker-dues`

**Description:** Shows earned vs paid amounts for workers.

**Response:**
```json
[
  {
    "worker_id": 3,
    "worker_name": "Hassan Ali",
    "worker_phone": "03009876543",
    "total_earned": 50000.00,
    "total_paid": 35000.00,
    "balance_due": 15000.00
  }
]
```

---

### 6. Pending Work Report
**Endpoint:** `GET /reports/pending-work`

**Description:** All incomplete tasks with order and worker details.

**Response:**
```json
[
  {
    "order_number": "ORD-20251221-001",
    "customer_name": "Ali Hassan",
    "customer_phone": "03001234567",
    "garment_type": "SHIRT",
    "quantity": 2,
    "task_type": "STITCHING",
    "worker_name": "Hassan Ali",
    "task_status": "IN_PROGRESS",
    "assigned_at": "2025-12-20T10:30:00.000Z",
    "delivery_date": "2025-12-25T00:00:00.000Z"
  }
]
```

---

### 7. Order Status Summary
**Endpoint:** `GET /reports/order-status-summary`

**Description:** Count and value of orders in each status.

**Response:**
```json
[
  {
    "status": "BOOKED",
    "total_orders": 25,
    "total_value": 125000.00
  },
  {
    "status": "CUTTING",
    "total_orders": 15,
    "total_value": 75000.00
  }
]
```

---

### 8. Profit & Loss Report
**Endpoint:** `GET /reports/profit-loss`

**Description:** Financial summary showing net profit.

**Query Parameters:**
- `startDate` (optional): YYYY-MM-DD format
- `endDate` (optional): YYYY-MM-DD format

**Response:**
```json
{
  "customer_payments": 500000.00,
  "worker_payments": 250000.00,
  "expenses": 100000.00,
  "net_profit": 150000.00
}
```

**Formula:**
```
Net Profit = Customer Payments - Worker Payments - Expenses
```

---

### 9. Detailed Profit & Loss Report
**Endpoint:** `GET /reports/profit-loss/detailed`

**Description:** Detailed P&L with category breakdowns.

**Query Parameters:**
- `startDate` (optional): YYYY-MM-DD format
- `endDate` (optional): YYYY-MM-DD format

**Response:**
```json
{
  "summary": {
    "customer_payments": 500000.00,
    "worker_payments": 250000.00,
    "expenses": 100000.00,
    "net_profit": 150000.00
  },
  "expense_breakdown": [
    {
      "category": "RENT",
      "total": 50000.00,
      "count": 1
    },
    {
      "category": "ELECTRICITY",
      "total": 15000.00,
      "count": 1
    }
  ],
  "top_workers_paid": [
    {
      "worker_name": "Hassan Ali",
      "total_paid": 75000.00,
      "payment_count": 10
    }
  ]
}
```

---

### 10. Delivery Schedule Report
**Endpoint:** `GET /reports/delivery-schedule`

**Description:** Upcoming deliveries within specified days.

**Query Parameters:**
- `daysAhead` (optional): Number of days to look ahead (default: 7)

**Response:**
```json
[
  {
    "order_number": "ORD-20251221-001",
    "customer_name": "Ahmed Khan",
    "phone": "03001234567",
    "delivery_date": "2025-12-25T00:00:00.000Z",
    "status": "STITCHING",
    "order_date": "2025-12-20T00:00:00.000Z",
    "days_remaining": 4
  }
]
```

---

### 11. Overdue Orders Report
**Endpoint:** `GET /reports/overdue-orders`

**Description:** Orders past delivery date but not delivered.

**Response:**
```json
[
  {
    "order_number": "ORD-20251215-005",
    "customer_name": "Ali Raza",
    "phone": "03009876543",
    "delivery_date": "2025-12-20T00:00:00.000Z",
    "status": "FINISHING",
    "days_overdue": 1
  }
]
```

---

### 12. Order Financial Report
**Endpoint:** `GET /reports/order-financial`

**Description:** Per-order profitability analysis.

**Query Parameters:**
- `orderId` (optional): Filter by specific order

**Response:**
```json
[
  {
    "order_id": 15,
    "order_number": "ORD-20251221-001",
    "customer_name": "Ahmed Khan",
    "order_total": 15000.00,
    "worker_cost": 8000.00,
    "order_profit": 7000.00,
    "profit_margin_percentage": 46.67
  }
]
```

---

### 13. Order Item Financial Breakdown
**Endpoint:** `GET /reports/order-financial/:orderId/items`

**Description:** Item-level financial breakdown for specific order.

**Response:**
```json
[
  {
    "item_id": 25,
    "garment_type": "SHIRT",
    "quantity": 2,
    "item_price": 3000.00,
    "item_total": 6000.00,
    "worker_cost": 3000.00,
    "item_profit": 3000.00
  }
]
```

---

### 14. Top Customers Report
**Endpoint:** `GET /reports/top-customers`

**Description:** Best customers by total spending.

**Query Parameters:**
- `limit` (optional): Number of customers to return (default: 20)

**Response:**
```json
[
  {
    "customer_id": 8,
    "customer_name": "Ahmed Khan",
    "phone": "03001234567",
    "total_orders": 15,
    "total_spent": 225000.00,
    "avg_order_value": 15000.00,
    "last_order_date": "2025-12-21T00:00:00.000Z"
  }
]
```

---

### 15. Task Efficiency Report
**Endpoint:** `GET /reports/task-efficiency`

**Description:** Task completion rates and average times by task type.

**Response:**
```json
[
  {
    "task_type": "CUTTING",
    "total_tasks": 150,
    "completed_tasks": 145,
    "completion_rate": 96.67,
    "avg_hours_to_complete": 2.5
  }
]
```

---

### 16. Garment Popularity Report
**Endpoint:** `GET /reports/garment-popularity`

**Description:** Most ordered garment types with revenue.

**Query Parameters:**
- `startDate` (optional): YYYY-MM-DD format
- `endDate` (optional): YYYY-MM-DD format

**Response:**
```json
[
  {
    "garment_type": "SHIRT",
    "total_orders": 85,
    "total_quantity": 120,
    "total_revenue": 360000.00,
    "avg_price": 3000.00
  }
]
```

---

### 17. Dashboard Summary
**Endpoint:** `GET /reports/dashboard`

**Description:** Quick overview for dashboard with key metrics.

**Response:**
```json
{
  "totals": {
    "total_customers": 150,
    "total_orders": 500,
    "active_workers": 12,
    "pending_tasks": 45
  },
  "this_month": {
    "orders_this_month": 85,
    "revenue_this_month": 425000.00
  },
  "today": {
    "orders_today": 5,
    "revenue_today": 25000.00
  },
  "overdue": {
    "overdue_orders": 3
  }
}
```

---

## 🔧 Integration Examples

### React/Angular Frontend
```typescript
// Fetch sales report
const response = await fetch('/api/reports/sales?startDate=2025-12-01&endDate=2025-12-31');
const data = await response.json();

// Fetch dashboard summary
const dashboard = await fetch('/api/reports/dashboard');
const summary = await dashboard.json();
```

### Using with PrimeNG Table
```typescript
loadSalesReport() {
  this.reportsService.getSalesReport(this.startDate, this.endDate)
    .subscribe({
      next: (data) => {
        this.salesData = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading report:', error);
      }
    });
}
```

---

## 📊 Chart Recommendations

### Sales Report
- **Chart Type:** Line Chart or Bar Chart
- **X-Axis:** Date
- **Y-Axis:** Total Sales Amount

### Order Status Summary
- **Chart Type:** Pie Chart or Doughnut Chart
- **Data:** Count per status

### Profit & Loss
- **Chart Type:** Stacked Bar Chart
- **Categories:** Customer Payments, Worker Payments, Expenses, Net Profit

### Top Customers
- **Chart Type:** Horizontal Bar Chart
- **X-Axis:** Total Spent
- **Y-Axis:** Customer Name

---

## 🔒 Security Considerations

1. **Authentication:** Add JWT authentication to all report endpoints
2. **Authorization:** Implement role-based access (only admin/manager)
3. **Rate Limiting:** Prevent report abuse
4. **Input Validation:** Validate date formats and numeric inputs

**Example with Guards:**
```typescript
@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'manager')
export class ReportsController {
  // ... endpoints
}
```

---

## ⚡ Performance Optimization

1. **Caching:** Cache frequently accessed reports
2. **Indexing:** Ensure database indexes on foreign keys and date columns
3. **Pagination:** Add pagination for large result sets
4. **Query Optimization:** Use database views for complex reports

**Example with Caching:**
```typescript
@Get('sales')
@CacheTTL(300) // Cache for 5 minutes
async getSalesReport(@Query('startDate') startDate?: string) {
  // ... implementation
}
```

---

## 📝 Export Features

Add export functionality for Excel/PDF:

```typescript
// Excel Export Example
import * as ExcelJS from 'exceljs';

@Get('sales/export')
async exportSalesReport(@Res() res: Response) {
  const data = await this.reportsService.getSalesReport();
  
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Sales Report');
  
  worksheet.columns = [
    { header: 'Date', key: 'date', width: 15 },
    { header: 'Total Orders', key: 'total_orders', width: 15 },
    { header: 'Total Sales', key: 'total_sales', width: 15 }
  ];
  
  worksheet.addRows(data);
  
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=sales-report.xlsx');
  
  await workbook.xlsx.write(res);
  res.end();
}
```

---

## 🧪 Testing

```typescript
describe('ReportsService', () => {
  it('should return sales report', async () => {
    const result = await service.getSalesReport('2025-12-01', '2025-12-31');
    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
  });
  
  it('should calculate profit correctly', async () => {
    const result = await service.getProfitLossReport();
    expect(result.net_profit).toBe(
      result.customer_payments - result.worker_payments - result.expenses
    );
  });
});
```

---

## 📌 Notes

- All monetary values are in decimal(10,2) format
- Dates are in MySQL datetime format
- NULL values are handled with COALESCE
- Queries are optimized with proper JOINs and indexes
- Reports exclude soft-deleted records (if implemented)

---

## 🚀 Next Steps

1. Add authentication/authorization
2. Implement caching for performance
3. Add export to Excel/PDF
4. Create scheduled reports (email daily/weekly)
5. Add data visualization components
6. Implement real-time updates with WebSockets
