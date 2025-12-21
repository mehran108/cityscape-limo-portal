# Database Structure - Tailor Management System

## Core Entities Overview

Your application has **11 main tables** organized around tailor shop management:

---

## 1. tailor_customer (Customer Information)
```
├─ id (PK, auto-increment)
├─ name (string, required)
├─ phone (string, required)
├─ address (string, nullable)
└─ created_at (timestamp)

Relationships:
  → Has Many: measurement (1:N)
  → Has Many: tailor_order (1:N)
```

---

## 2. measurement (Customer Measurements)
```
├─ id (PK, auto-increment)
├─ customer_id (FK → tailor_customer, required)
├─ garment_type (string, required) [SHIRT, PANT, SUIT, KURTA, etc.]
├─ measurement_json (JSON, required) {chest: 40, length: 30, etc.}
├─ notes (text, nullable)
└─ created_at (timestamp)

Relationships:
  → Belongs To: tailor_customer (N:1)
  → Referenced By: order_item (1:N)
```

---

## 3. tailor_order (Customer Orders)
```
├─ id (PK, auto-increment)
├─ order_number (string, unique, required) [ORD-20250101-001]
├─ customer_id (FK → tailor_customer, required)
├─ order_date (datetime, required)
├─ delivery_date (datetime, required)
├─ total_price (decimal(10,2), default: 0)
├─ advance_paid (decimal(10,2), default: 0)
├─ status (enum, default: BOOKED)
│   └─ Values: BOOKED, CUTTING, STITCHING, FINISHING, READY, DELIVERED
├─ notes (text, nullable)
└─ created_at (timestamp)

Relationships:
  → Belongs To: tailor_customer (N:1)
  → Has Many: order_item (1:N, cascade)
  → Has Many: customer_payment (1:N)
```

---

## 4. order_item (Individual Items in Order)
```
├─ id (PK, auto-increment)
├─ order_id (FK → tailor_order, required)
├─ garment_type (string, required) [SHIRT, PANT, SUIT, etc.]
├─ quantity (int, default: 1)
├─ measurement_id (FK → measurement, nullable)
├─ notes (text, nullable)
├─ item_price (decimal(10,2), default: 0)
└─ image_url (longtext, nullable) [base64 encoded image]

Relationships:
  → Belongs To: tailor_order (N:1)
  → Belongs To: measurement (N:1)
  → Has Many: task_assignment (1:N, cascade)
```

---

## 5. worker (Worker/Artisan Information)
```
├─ id (PK, auto-increment)
├─ name (string, required)
├─ phone (string, required)
├─ skill (string, nullable) [CUTTER, STITCHER, FINISHER]
├─ is_active (boolean, default: true)
└─ created_at (timestamp)

Relationships:
  → Has Many: worker_rate (1:N)
  → Has Many: task_assignment (1:N)
  → Has Many: worker_payment (1:N)
```

---

## 6. worker_rate (Worker Pricing Configuration)
```
├─ id (PK, auto-increment)
├─ worker_id (FK → worker, required)
├─ garment_type (string, required) [SHIRT, PANT, SUIT, etc.]
├─ task_type (string, required) [CUTTING, STITCHING, FINISHING]
├─ rate_amount (decimal(10,2), required) [Rate in rupees]
└─ created_at (timestamp)

Relationships:
  → Belongs To: worker (N:1)
```

---

## 7. task_assignment (Work Distribution)
```
├─ id (PK, auto-increment)
├─ order_item_id (FK → order_item, required)
├─ task_type (string, required) [CUTTING, STITCHING, FINISHING]
├─ worker_id (FK → worker, required)
├─ rate (decimal(10,2), required) [Rate snapshot at assignment]
├─ status (enum, default: ASSIGNED)
│   └─ Values: ASSIGNED, IN_PROGRESS, COMPLETED
├─ assigned_at (timestamp)
├─ completed_at (timestamp, nullable)
└─ notes (text, nullable)

Relationships:
  → Belongs To: order_item (N:1)
  → Belongs To: worker (N:1)
```

---

## 8. worker_payment (Worker Payment Records)
```
├─ id (PK, auto-increment)
├─ worker_id (FK → worker, required)
├─ amount (decimal(10,2), required)
├─ payment_date (datetime, required)
├─ notes (text, nullable)
└─ created_at (timestamp)

Relationships:
  → Belongs To: worker (N:1)
```

---

## 9. customer_payment (Customer Payment Records)
```
├─ id (PK, auto-increment)
├─ order_id (FK → tailor_order, required)
├─ amount (decimal(10,2), required)
├─ payment_mode (string, required) [CASH, CARD, BANK_TRANSFER]
├─ payment_date (datetime, required)
├─ notes (text, nullable)
└─ created_at (timestamp)

Relationships:
  → Belongs To: tailor_order (N:1)
```

---

## 10. expense (Business Expense Tracking)
```
├─ id (PK, auto-increment)
├─ category (string, required) [RENT, ELECTRICITY, MATERIALS, SALARIES]
├─ amount (decimal(10,2), required)
├─ expense_date (datetime, required)
├─ notes (text, nullable)
└─ created_at (timestamp)

Relationships: None (standalone)
```

---

## 11. user (System Users/Staff)
```
├─ id (PK, auto-increment)
├─ name (string, required, default: '')
├─ role (string, required, default: '')
├─ email (string, required, default: '')
├─ phone (string, required, default: '')
└─ address (string, nullable)

Relationships: None (standalone)
```

---

## Entity Relationship Diagram (Text Format)

```
tailor_customer
     ├──[1:N]──> measurement
     └──[1:N]──> tailor_order
                      ├──[1:N]──> order_item
                      │                ├──[N:1]──> measurement
                      │                └──[1:N]──> task_assignment
                      │                                 └──[N:1]──> worker
                      │                                                 ├──[1:N]──> worker_rate
                      │                                                 └──[1:N]──> worker_payment
                      └──[1:N]──> customer_payment

expense (standalone)
user (standalone)
```

---

## Key Business Flows

### 1. Order Creation Flow
```
Customer → Measurement → Tailor Order → Order Items (with images) → Task Assignments
```

### 2. Worker Management Flow
```
Worker → Worker Rates (by garment/task) → Task Assignments → Worker Payments
```

### 3. Payment Tracking
- **Customer Payments:** Linked to orders
- **Worker Payments:** Linked to workers
- **Business Expenses:** Standalone tracking

---

## Data Features

- **Image Storage:** Order items store base64-encoded images in `longtext` column
- **JSON Storage:** Measurements use flexible JSON for dynamic attributes
- **Enum Types:** Order status, task status for workflow management
- **Cascading:** Order deletion cascades to items and task assignments
- **Timestamps:** All entities track creation time
- **Decimal Precision:** All monetary values use `decimal(10,2)`

---

## Table Relationships Summary

| Parent Table | Child Table | Relationship | Cascade |
|---|---|---|---|
| tailor_customer | measurement | 1:N | No |
| tailor_customer | tailor_order | 1:N | No |
| tailor_order | order_item | 1:N | Yes |
| tailor_order | customer_payment | 1:N | No |
| order_item | task_assignment | 1:N | Yes |
| measurement | order_item | 1:N | No |
| worker | worker_rate | 1:N | No |
| worker | task_assignment | 1:N | No |
| worker | worker_payment | 1:N | No |

---

## Index Recommendations

For optimal performance, consider these indexes:

```sql
-- Unique constraints
CREATE UNIQUE INDEX idx_order_number ON tailor_order(order_number);

-- Foreign key indexes
CREATE INDEX idx_measurement_customer ON measurement(customer_id);
CREATE INDEX idx_order_customer ON tailor_order(customer_id);
CREATE INDEX idx_order_item_order ON order_item(order_id);
CREATE INDEX idx_task_order_item ON task_assignment(order_item_id);
CREATE INDEX idx_task_worker ON task_assignment(worker_id);
CREATE INDEX idx_worker_rate_worker ON worker_rate(worker_id);
CREATE INDEX idx_worker_payment_worker ON worker_payment(worker_id);
CREATE INDEX idx_customer_payment_order ON customer_payment(order_id);

-- Search indexes
CREATE INDEX idx_customer_phone ON tailor_customer(phone);
CREATE INDEX idx_worker_phone ON worker(phone);
CREATE INDEX idx_order_status ON tailor_order(status);
CREATE INDEX idx_task_status ON task_assignment(status);

-- Date range indexes
CREATE INDEX idx_order_date ON tailor_order(order_date);
CREATE INDEX idx_delivery_date ON tailor_order(delivery_date);
CREATE INDEX idx_expense_date ON expense(expense_date);
```
