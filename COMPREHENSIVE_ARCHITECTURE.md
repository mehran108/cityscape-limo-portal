# Tailor App - Architecture & Implementation Guide

## 1. Project Overview

**Tailor-App** = full-stack management system for tailor shops. Tracks customers, orders, workers, payments, tasks, measurements. Supports multi-user roles, analytics, reporting.

**Name:** CityscapeLimoPortal (legacy naming)  
**Type:** Nx monorepo (Angular 19 frontend + NestJS 10 backend)  
**Database:** MySQL 8+  
**Status:** Core features complete, reports module ~80% done

---

## 2. Technology Stack

### Backend
- **Framework:** NestJS 10.0.2
- **ORM:** TypeORM 0.3.21
- **Database:** MySQL 3.13.0
- **Runtime:** Node.js
- **Email:** Nodemailer 6.10.0 (SMTP via Handlebars templates)
- **Validation:** class-validator 0.14.1, class-transformer 0.5.1

### Frontend
- **Framework:** Angular 19.2.0
- **Routing:** Angular Router (lazy-loaded modules)
- **HTTP:** HttpClientModule with custom services
- **UI Kit:** PrimeNG 19.0.9 + Bootstrap 5.3.3
- **Charts:** Chart.js 4.5.1, PrimeNG Charts
- **Auth:** Angularx-social-login 2.3.0

### DevOps
- **Build Tool:** Nx 20.5.0 (monorepo orchestration)
- **Package Manager:** npm
- **Containers:** Docker (dockerfile + docker-compose.yml)
- **Testing:** Jest 29.7.0
- **Linting:** ESLint 9.8.0
- **Build Bundler:** Webpack 5

---

## 3. Architecture Overview

```
Tailor-App (Nx Monorepo Root)
├── apps/
│   ├── backend/          # NestJS API server
│   └── frontend/         # Angular SPA
├── scripts/              # Setup/seed scripts
├── uploads/              # User-uploaded files (order item images)
└── docker-compose.yml    # Local dev environment
```

### Communication Flow
```
Angular Frontend (Port 4200)
    ↓ HTTP/HTTPS
NestJS Backend API (Port 3000)
    ↓ TypeORM Queries
MySQL Database
```

---

## 4. Database Design

### Core Entities (11 tables)

#### 1. **tailor_customer** - Customer info storage
```
Columns: id, name, phone, address, created_at
Relations: 1→N measurements, 1→N orders
Key: Primary repository for all customer-related operations
```

#### 2. **measurement** - Customer body/garment measurements
```
Columns: id, customer_id, garment_type, measurement_json, notes, created_at
garment_type: SHIRT|PANT|SUIT|KURTA|DRESS|etc (enum-like string)
measurement_json: {chest, length, waist, sleeve, ...} (JSON structure)
Usage: Referenced in order_item.measurement_id for ordered garments
```

#### 3. **tailor_order** - Master order record
```
Columns: id, order_number, customer_id, order_date, delivery_date, 
         total_price, advance_paid, status, notes, created_at
order_number: Unique format "ORD-YYYYMMDD-RRR" (auto-generated)
status: BOOKED|CUTTING|STITCHING|FINISHING|READY|DELIVERED
Relations: 1→N order_items, 1→N customer_payments, N:1 customer
Cascade: Delete order → delete all order_items & task_assignments
```

#### 4. **order_item** - Individual garment in order
```
Columns: id, order_id, garment_type, quantity, measurement_id, 
         notes, item_price, image_url
image_url: Base64-encoded garment photo (longtext field)
Relations: 1→N task_assignments, N:1 measurement
Cascade: Delete item → delete all task_assignments
Purpose: Granular tracking of order components
```

#### 5. **worker** - Tailor artisan/worker
```
Columns: id, name, phone, skill, is_active, created_at
skill: CUTTER|STITCHER|FINISHER (specialization)
is_active: Boolean flag for active/inactive workers
Relations: 1→N worker_rate, 1→N task_assignments, 1→N worker_payments
```

#### 6. **worker_rate** - Piece-rate pricing table
```
Columns: id, worker_id, garment_type, task_type, rate_amount, created_at
task_type: CUTTING|STITCHING|FINISHING
rate_amount: Decimal price per piece (e.g., ₹50 for cutting a shirt)
Purpose: Define payment per task per garment type per worker
Lookup: task_assignment.rate references this at assignment time
```

#### 7. **task_assignment** - Work distribution & tracking
```
Columns: id, order_item_id, task_type, worker_id, rate, 
         status, assigned_at, completed_at, notes
status: ASSIGNED|IN_PROGRESS|COMPLETED
rate: Snapshot of worker_rate at assignment time (immutable)
Relations: N:1 order_item, N:1 worker
Purpose: Track who does what, when, and payment snapshot
```

#### 8. **customer_payment** - Customer payment records
```
Columns: id, order_id, amount, payment_mode, payment_date, notes, created_at
payment_mode: CASH|CARD|BANK_TRANSFER
Relations: N:1 tailor_order
Purpose: Track partial/full payments against orders
Usage: Linked to order for dues calculation
```

#### 9. **worker_payment** - Worker salary/payment records
```
Columns: id, worker_id, amount, payment_date, notes, created_at
Relations: N:1 worker
Purpose: Record payments made to workers
Usage: Track worker earnings, generate payment reports
```

#### 10. **expense** - Business expense tracking
```
Columns: id, category, amount, expense_date, notes, created_at
category: RENT|ELECTRICITY|MATERIALS|SALARIES (flexible string)
Relations: None (standalone)
Purpose: Track shop operational costs for P&L reports
```

#### 11. **user** - System users/staff
```
Columns: id, name, role, email, phone, address
Relations: None
Purpose: Staff login credentials (role-based access control)
Note: Currently minimal usage; auth logic in booking/customer modules
```

### Entity Relationship Diagram
```
tailor_customer
    ├─[1:N]→ measurement
    └─[1:N]→ tailor_order
              ├─[1:N]→ order_item
              │        ├─[N:1]→ measurement
              │        └─[1:N]→ task_assignment
              │                 ├─[N:1]→ worker
              │                 └─[N:1]→ worker_rate
              │
              └─[1:N]→ customer_payment

worker
    ├─[1:N]→ worker_rate
    ├─[1:N]→ task_assignment
    └─[1:N]→ worker_payment

expense (standalone)
```

---

## 5. Backend Architecture (NestJS)

### Module Organization

```
backend/src/
├── app/                          # Root application module
│   ├── app.module.ts            # Import all modules, configure TypeORM
│   ├── app.controller.ts        # Root health check
│   └── app.service.ts
│
├── modules/                      # Feature modules (16 total)
│   ├── tailor-customer/         # CRUD + list operations
│   ├── measurement/             # Garment measurement data
│   ├── tailor-order/            # Order lifecycle management
│   ├── order-item/              # Line items in orders
│   ├── worker/                  # Worker/artisan management
│   ├── worker-rate/             # Piece-rate configuration
│   ├── task-assignment/         # Work distribution & tracking
│   ├── customer-payment/        # Payment recording (customer)
│   ├── worker-payment/          # Payment recording (worker)
│   ├── task-type/               # Task type definitions
│   ├── expense/                 # Expense tracking
│   ├── report/                  # Legacy report module
│   ├── reports/                 # NEW: Analytics & dashboards (17 endpoints)
│   ├── user/                    # User/staff management
│   ├── customer/                # Original booking system (legacy)
│   ├── booking/                 # Original booking (legacy)
│   └── payment/                 # Original payment (legacy)
│
├── helpers/
│   └── handlebars.helpers.ts    # Email template helpers
│
├── email-templates/
│   └── booking-confirmation.hbs # Email templates
│
└── main.ts                       # Application entry point
```

### Core Modules Structure (Pattern)

Each module follows NestJS convention:
```
module-name/
├── module-name.module.ts        # @Module decorator, imports
├── module-name.service.ts       # Business logic, @Injectable
├── module-name.controller.ts    # REST endpoints, @Controller
└── module-name.ts               # TypeORM entity class
```

### Key Service Patterns

#### TailorOrderService
- `create()` → Generate order_number, link customer, create items
- `findByStatus()` → Filter orders by status (BOOKED, CUTTING, etc.)
- `updateStatus()` → Transition order through workflow
- Query relations: Always eagerly load customer, items, measurements, task_assignments, payments

#### ReportsService (17 methods)
- `getDailySalesReport()` → Sales by date + trend
- `getMonthlyReport()` → Aggregated sales/earnings
- `getProfitLossReport()` → Revenue - (expenses + worker payments)
- `getOrderStatusSummary()` → Count by status
- `getPendingWorkReport()` → Tasks not completed
- `getWorkerEarningsReport()` → Worker wages owed
- `getTopCustomersReport()` → By order count/revenue
- `getTaskEfficiencyReport()` → Tasks/worker/day metrics

Query Pattern: TypeORM query builder with aggregate functions (SUM, COUNT, AVG), date ranges, grouping.

### API Endpoint Architecture

**Base URL:** `http://localhost:3000/api`

#### Tailor Customer Endpoints
```
GET    /tailor-customer              → List all customers
GET    /tailor-customer/:id          → Get customer + all orders/measurements
POST   /tailor-customer              → Create customer
PATCH  /tailor-customer/:id          → Update customer
DELETE /tailor-customer/:id          → Delete customer (cascade)
```

#### Tailor Order Endpoints
```
GET    /tailor-order                 → List orders (with pagination)
GET    /tailor-order/:id             → Get order + items + tasks + payments
POST   /tailor-order                 → Create order + line items
PATCH  /tailor-order/:id             → Update status, dates, pricing
DELETE /tailor-order/:id             → Delete (cascade to items/tasks)
GET    /tailor-order/status/:status  → Filter by status
```

#### Order Item Endpoints
```
GET    /order-item                   → List items
POST   /order-item/:orderId          → Add item to order
PATCH  /order-item/:id               → Update item details
DELETE /order-item/:id               → Remove item (cascade tasks)
```

#### Task Assignment Endpoints
```
POST   /task-assignment              → Assign task to worker
PATCH  /task-assignment/:id/status   → Mark ASSIGNED→IN_PROGRESS→COMPLETED
GET    /task-assignment/pending      → List unfinished tasks
```

#### Reports Endpoints (17 total)
```
GET    /reports/sales                → Daily sales + advance/balance
GET    /reports/sales/monthly        → Monthly aggregated sales
GET    /reports/customer-dues        → List customers + outstanding balance
GET    /reports/worker-earnings      → Worker wages owed
GET    /reports/worker-dues          → Same as worker-earnings
GET    /reports/pending-work         → Tasks not completed
GET    /reports/order-status-summary → Count per status
GET    /reports/profit-loss          → Revenue - Expenses - Worker Payments
GET    /reports/profit-loss/detailed → Detailed P&L breakdown
GET    /reports/delivery-schedule    → Orders by delivery date
GET    /reports/overdue-orders       → Orders past delivery date
GET    /reports/order-financial      → Per-order financial breakdown
GET    /reports/order-financial/:id/items → Item-level details
GET    /reports/top-customers        → Top 10 by revenue
GET    /reports/task-efficiency      → Tasks per worker per day
GET    /reports/garment-popularity   → Garment type frequency
GET    /reports/dashboard            → Summary metrics (key numbers)
```

### Authentication & Authorization

**Current Status:** Basic user model exists, no middleware implemented yet.  
**User Entity:** id, name, role, email, phone, address  
**Planned:** JWT token + role-based access control (RBAC) per endpoint

---

## 6. Frontend Architecture (Angular 19)

### Project Structure

```
frontend/src/
├── app/
│   ├── app.component.*          # Root component
│   ├── app.routes.ts            # Main routing config
│   ├── app.config.ts            # Angular app config
│   ├── guards/
│   │   └── app-master.guard.ts  # Route guard (auth placeholder)
│   │
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── login/
│   │   │   │   ├── login.component.ts
│   │   │   │   ├── login.component.html
│   │   │   │   └── login.component.scss
│   │   │   └── (auth module)
│   │   │
│   │   ├── admin/
│   │   │   ├── admin-dashboard/  # Main admin panel
│   │   │   ├── reports/          # Reports submodule
│   │   │   │   ├── reports-dashboard.component      # Landing
│   │   │   │   ├── sales-report.component           # ✅ Done
│   │   │   │   ├── customer-dues-report.component   # ✅ Done
│   │   │   │   ├── profit-loss-report.component     # ✅ Done
│   │   │   │   ├── customer-list-report.component   # ⏳ TODO
│   │   │   │   ├── worker-earnings-report.component # ⏳ TODO
│   │   │   │   └── (11 more components)
│   │   │   │
│   │   │   ├── tailor-customer/
│   │   │   ├── tailor-order/
│   │   │   ├── worker/
│   │   │   └── (other CRUD modules)
│   │   │
│   │   └── shared/
│   │       ├── ui.module.ts        # Shared UI components
│   │       ├── components/         # Reusable components
│   │       └── pipes/              # Custom pipes
│   │
│   ├── services/
│   │   ├── api.service.ts          # Generic HTTP wrapper
│   │   ├── booking-data.service.ts # Booking data (legacy)
│   │   ├── reports-api.service.ts  # 17 report API methods
│   │   ├── tailor-api.service.ts   # Tailor-specific API calls
│   │   ├── payment.service.ts      # Payment handling (Stripe)
│   │   └── localstorage.service.ts # Client-side state
│   │
│   ├── common/
│   │   └── keys.ts                 # API endpoint constants
│   │
│   ├── environments/
│   │   ├── environment.ts          # Dev config (baseURL)
│   │   └── environment.prod.ts     # Prod config
│   │
│   └── assets/
│       └── images/                 # Logo, icons, etc.
│
├── index.html
├── main.ts
├── styles.scss
└── test-setup.ts
```

### Routing Structure

**Root Routes** (app.routes.ts)
```typescript
/login          → LoginComponent
/               → Redirect to /admin
/admin          → AdminModule (lazy-loaded)
```

**Admin Routes** (admin.module)
```
/admin/dashboard              → Dashboard
/admin/tailor-customers       → Customer list/CRUD
/admin/tailor-orders          → Order list/detail
/admin/workers                → Worker management
/admin/reports                → Reports hub
/admin/reports/sales          → Sales report page
/admin/reports/customer-dues  → Dues report page
/admin/reports/profit-loss    → P&L report page
... (12 more report pages)
```

### Services Architecture

#### ReportsApiService
```typescript
Methods (17 total):
  getSalesReport(startDate?, endDate?)
  getMonthlySalesReport(year?)
  getCustomerDueReport()
  getWorkerEarningsReport(startDate?, endDate?, workerId?)
  getWorkerPaymentDueReport()
  getPendingWorkReport()
  getTaskEfficiencyReport()
  getOrderStatusSummary()
  getProfitLossReport()
  getDetailedProfitLoss()
  getDeliveryScheduleReport()
  getOverdueOrdersReport()
  getOrderFinancialReport(startDate?, endDate?)
  getOrderFinancialItemBreakdown(orderId)
  getTopCustomersReport(limit?)
  getGarmentPopularityReport()
  getDashboardSummary()

Pattern: HTTP GET queries with optional params, returns Observable<any>
```

#### TailorApiService
```typescript
Wrapper methods for:
  - Tailor customer CRUD
  - Order CRUD + status updates
  - Order item management
  - Worker + rate management
  - Task assignment + status transitions
  - Payment recording
```

### Component Patterns

#### Reports Dashboard Component
- Landing page listing all reports
- Card layout with quick metrics
- Navigation to individual report pages

#### Sales Report Component (Template)
```html
<div class="filters">
  <date-range-picker>
  <button>Generate Report</button>
</div>

<div class="metrics">
  <card>Total Orders: {{summary.orderCount}}</card>
  <card>Sales: {{summary.totalSales}}</card>
  <card>Advance Paid: {{summary.advancePaid}}</card>
  <card>Balance: {{summary.balance}}</card>
</div>

<chart type="line">...</chart>
<data-table [data]="salesData" [columns]="columns"></data-table>
```

#### Completed Report Components
1. **sales-report.component** - Line chart + table + filters
2. **customer-dues-report.component** - Customer list + priority tags
3. **profit-loss-report.component** - Doughnut chart + expense breakdown
4. **reports-dashboard.component** - Navigation hub

### UI Framework Integration

- **PrimeNG 19:** Card, DataTable, Chart, Button, Calendar
- **Bootstrap 5:** Grid, utilities, responsive design
- **PrimeIcons 7:** Icon library
- **Chart.js 4:** Line, bar, doughnut charts

---

## 7. Key Features

### Tailor Shop Management
1. **Customer Management** - Store customer info, measurements, contact
2. **Order Lifecycle** - Track from BOOKED → CUTTING → STITCHING → FINISHING → READY → DELIVERED
3. **Work Assignment** - Distribute tasks (CUTTING, STITCHING, FINISHING) to workers
4. **Measurement Tracking** - Store custom measurements per garment per customer
5. **Piece-Rate Pricing** - Configure payment rate per worker per task per garment type
6. **Payment Tracking** - Record partial/full customer payments + worker wages

### Analytics & Reporting (17 Reports)
1. **Sales Reports** - Daily/monthly sales with trends
2. **Financial Reports** - Profit & loss, order-level breakdown
3. **Dues Reports** - Customer outstanding balance, worker earnings owed
4. **Work Reports** - Pending tasks, task efficiency per worker
5. **Delivery Reports** - Delivery schedule, overdue orders
6. **Popularity Reports** - Top customers, popular garment types
7. **Dashboard** - Key metrics snapshot

### Email Notifications (via Nodemailer)
- Booking confirmation templates (Handlebars-based)
- Extensible for order status updates

### Payment Integration (Stripe)
- Frontend: Stripe.js integration
- Backend: Stripe API calls (existing, legacy)

---

## 8. Implementation Patterns

### Backend Patterns

#### Service Injection Pattern
```typescript
// In tailor-order.service.ts
constructor(
  @InjectRepository(TailorOrder)
  private readonly orderRepository: Repository<TailorOrder>,
  @InjectRepository(TailorCustomer)
  private readonly customerRepository: Repository<TailorCustomer>
) {}
```
- Repositories injected via TypeORM @InjectRepository decorator
- Services are @Injectable singletons
- Dependency resolution handled by NestJS IoC container

#### Error Handling Pattern
```typescript
async findOne(id: number): Promise<TailorOrder> {
  const order = await this.orderRepository.findOne({ where: { id } });
  if (!order) {
    throw new NotFoundException(`Order ${id} not found`);
  }
  return order;
}
```
- Custom exceptions: NotFoundException, BadRequestException, etc.
- NestJS built-in exception filters return HTTP status codes
- Global exception handler in main.ts

#### Query Optimization Pattern
```typescript
// Load all related data upfront (eager loading)
relations: ['customer', 'items', 'items.measurement', 'items.task_assignments', 'items.task_assignments.worker', 'payments']
```
- TypeORM relations parameter eagerly fetches associated records
- Avoids N+1 query problems
- Single query returns complete object tree

#### Reporting Query Pattern
```typescript
// TypeORM QueryBuilder for complex aggregations
queryBuilder
  .select('order.order_id', 'orderId')
  .addSelect('SUM(payment.amount)', 'totalPaid')
  .addSelect('order.total_price - SUM(payment.amount)', 'balance')
  .leftJoin(CustomerPayment, 'payment', 'payment.order_id = order.id')
  .groupBy('order.id')
  .getRawMany()
```
- QueryBuilder constructs SQL with aggregation functions
- .getRawMany() returns scalar results (not entities)
- Optimized for report generation

### Frontend Patterns

#### Service Pattern (Http Wrapper)
```typescript
// reports-api.service.ts
getSalesReport(startDate?, endDate?): Observable<any> {
  let url = `${this.BASE_URL}/reports/sales`;
  const params: string[] = [];
  if (startDate) params.push(`startDate=${startDate}`);
  if (endDate) params.push(`endDate=${endDate}`);
  if (params.length > 0) url += `?${params.join('&')}`;
  return this.http.get(url);
}
```
- Encapsulates API calls
- Builds query strings from optional parameters
- Returns Observable for RxJS chaining

#### Component Pattern (Report Template)
```typescript
// sales-report.component.ts
export class SalesReportComponent implements OnInit {
  salesData: any[] = [];
  chartData: any;
  
  constructor(private reportsApi: ReportsApiService) {}
  
  ngOnInit() {
    this.loadReport();
  }
  
  loadReport(startDate?, endDate?) {
    this.reportsApi.getSalesReport(startDate, endDate)
      .subscribe(
        (data) => {
          this.salesData = data;
          this.prepareChart();
        },
        (error) => console.error(error)
      );
  }
  
  prepareChart() {
    this.chartData = {
      labels: this.salesData.map(x => x.date),
      datasets: [{
        label: 'Sales',
        data: this.salesData.map(x => x.amount)
      }]
    };
  }
}
```
- Fetch data in ngOnInit
- Transform raw data for chart/table display
- Handle errors via subscribe error callback

#### Lazy Loading Pattern
```typescript
// app.routes.ts
{
  path: 'admin',
  loadChildren: () => import('../modules/admin/admin.module')
    .then(m => m.AdminModule)
}
```
- Child routes loaded on demand, not at app startup
- Reduces initial bundle size
- Admin module only loads after navigation

---

## 9. Data Flow Examples

### Create Order Workflow

**Frontend:**
1. User fills form (customer, items, dates, prices)
2. Click "Create Order"
3. Service calls `POST /api/tailor-order` with payload

**Backend:**
1. Controller receives request body
2. Service validates (customer exists, items valid)
3. Service calls `generateOrderNumber()`
4. Service saves TailorOrder + OrderItems to DB (cascade)
5. Returns created order with ID

**Response:**
```json
{
  "id": 42,
  "order_number": "ORD-20250518-743",
  "customer_id": 5,
  "items": [
    { "id": 101, "garment_type": "SHIRT", "quantity": 2, "item_price": 500 }
  ],
  "total_price": 1000,
  "status": "BOOKED",
  "created_at": "2025-05-18T10:30:00Z"
}
```

### Assign Task Workflow

**Frontend:**
1. User selects order item
2. User picks worker + task type (CUTTING)
3. System looks up worker_rate for garment_type + task_type
4. Service calls `POST /api/task-assignment` with rate snapshot

**Backend:**
1. Task assignment created
2. rate field = snapshot of worker_rate at assignment time (immutable)
3. Return task assignment record

### Generate Sales Report Workflow

**Frontend:**
1. User enters date range
2. Click "Generate Report"
3. Service calls `GET /api/reports/sales?startDate=2025-05-01&endDate=2025-05-31`

**Backend:**
1. Query builder aggregates tailor_orders by date
2. SUM(advance_paid), SUM(total_price - advance_paid) = balance
3. Return array of daily summaries

**Response:**
```json
[
  {
    "date": "2025-05-18",
    "orderCount": 5,
    "totalSales": 5000,
    "advancePaid": 3000,
    "balance": 2000
  }
]
```

**Frontend:**
1. Receive data
2. Transform for chart (labels = dates, data = totals)
3. Display table + line chart

---

## 10. Deployment Setup

### Docker Configuration

**Dockerfile (Backend)**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY apps/backend/dist ./
EXPOSE 3000
CMD ["node", "main.js"]
```

**Dockerfile (Frontend)**
```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY . .
RUN npm ci && npm run build:frontend

FROM nginx:alpine
COPY --from=builder /app/dist/apps/frontend /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**docker-compose.yml**
```yaml
version: '3.9'
services:
  mysql:
    image: mysql:8
    environment:
      MYSQL_ROOT_PASSWORD: root
      MYSQL_DATABASE: tailor_app
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql

  backend:
    build: .
    ports:
      - "3000:3000"
    depends_on:
      - mysql
    environment:
      DB_HOST: mysql
      DB_USER: root
      DB_PASS: root
      DB_NAME: tailor_app

  frontend:
    build: .
    ports:
      - "4200:4200"
    depends_on:
      - backend

volumes:
  mysql_data:
```

### Environment Variables (.env)

**Backend:**
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=root
DB_NAME=tailor_app
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@email.com
SMTP_PASS=app-password
SMTP_SECURE=false
```

**Frontend (environment.ts):**
```typescript
export const baseURL = 'http://localhost:3000/api';
export const environment = { production: false };
```

### Build & Run Commands

**Development:**
```bash
npm run backend              # Serve backend on 3000
npm run frontend --ssl       # Serve frontend on 4200
```

**Production Build:**
```bash
npm run build:backend        # Compile NestJS to dist/
npm run build:frontend       # Build Angular bundle
npm run start                # Start production server
```

**Docker:**
```bash
docker-compose up            # Build + run all services
docker-compose up --build    # Rebuild images
```

### Database Seed (Optional)

**scripts/seed-db.sql** - Populate test data
```bash
mysql -h localhost -u root -p tailor_app < scripts/seed-db.sql
```

---

## 11. Development Workflow

### Nx Monorepo Commands

```bash
# Run specific project
npx nx serve backend                    # Start backend dev server
npx nx serve frontend                   # Start frontend dev server

# Build
npx nx build backend                    # Compile backend
npx nx build frontend                   # Build frontend bundle

# Testing
npx nx test backend                     # Unit tests
npx nx test frontend

# Linting
npx nx lint backend
npx nx lint frontend

# View dependency graph
npx nx graph                            # Visual project dependencies
npx nx show project backend             # Show backend targets

# Generate new code
npx nx g @nx/angular:component my-comp --project=frontend
npx nx g @nx/nest:service my-service --project=backend
```

### Feature Development Checklist

1. **Backend:**
   - [ ] Create entity class (database schema)
   - [ ] Create module (.module.ts)
   - [ ] Create service (.service.ts)
   - [ ] Create controller (.controller.ts)
   - [ ] Add module to AppModule imports
   - [ ] Test via Postman/Thunder Client

2. **Frontend:**
   - [ ] Create component (component.ts, .html, .scss)
   - [ ] Create API service method
   - [ ] Add route to module
   - [ ] Add navigation link
   - [ ] Test in browser

3. **Testing:**
   - [ ] Unit tests (jest)
   - [ ] Component tests
   - [ ] API integration tests

---

## 12. Known Limitations & TODO

### Reports Module Status
- ✅ Backend: All 17 endpoints implemented
- ✅ Frontend: 4 report components done (Sales, Dues, P&L, Dashboard)
- ⏳ TODO: 13 more report UI components needed
- ⏳ TODO: Export to PDF/Excel for reports

### Authentication
- ⏳ JWT token implementation incomplete
- ⏳ Role-based access control not enforced
- ⏳ User login validation missing

### Performance
- ⏳ Database indexing not optimized (add indexes on FK columns)
- ⏳ API response caching not implemented
- ⏳ Pagination not fully implemented on list endpoints

### UI/UX
- ⏳ Mobile responsiveness incomplete (design for desktop first)
- ⏳ Error messages need user-friendly copy
- ⏳ Loading states not consistent

### Testing
- ⏳ E2E tests missing
- ⏳ Service unit test coverage ~30%
- ⏳ Controller tests missing

---

## 13. Quick Reference

### Key Files to Modify

**Add new feature:**
- Backend: `apps/backend/src/modules/feature-name/`
- Frontend: `apps/frontend/src/app/modules/feature-name/`

**Configure database:**
- `apps/backend/src/app/app.module.ts` (TypeORM config)
- `.env` file (connection params)

**Configure routing:**
- Frontend: `apps/frontend/src/app/app.routes.ts`
- Backend: Controller decorators (@Get, @Post, etc.)

**Update API URL:**
- Frontend: `apps/frontend/src/environments/environment.ts`

**Styling:**
- Global: `apps/frontend/src/styles.scss`
- Component: `apps/frontend/src/app/modules/*/**.scss`

### Useful Links

- Nx Docs: https://nx.dev
- NestJS Docs: https://docs.nestjs.com
- Angular Docs: https://angular.io
- TypeORM Docs: https://typeorm.io
- PrimeNG: https://primeng.org

---

## 14. Architecture Decisions

### Why Nx Monorepo?
- Shared code/types across frontend + backend
- Unified build system
- Dependency graph visualization
- Consistent dev experience

### Why NestJS?
- Structured, modular architecture
- Dependency injection out-of-box
- TypeORM integration
- Strong TypeScript support

### Why TypeORM?
- Type-safe queries via decorators
- Automatic migration generation
- Query builder for complex SQL
- Supports MySQL, PostgreSQL, SQLite, etc.

### Why Angular (not React)?
- Built-in routing, HTTP client
- RxJS for reactive data flow
- Strong TypeScript integration
- Opinionated structure (good for teams)

### Why PrimeNG?
- Rich component library (99+ components)
- Mobile-friendly
- Charts, tables, forms out-of-box
- Active maintenance + community

---

End of Comprehensive Architecture Documentation.
