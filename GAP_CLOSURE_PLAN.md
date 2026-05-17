# Gap Closure Plan - 1 Week Sprint

**Timeline:** 1 week (5 business days)  
**Team:** Solo dev  
**Focus:** Testing & Quality  
**Success Metric:** Ship production-ready code with 60%+ test coverage

---

## Executive Summary

**High-Level Priorities (Pareto 80/20):**
1. **Testing Infrastructure** (Day 1) - Core services + API tests
2. **Critical Reports UI** (Days 2-3) - 5 most-used reports
3. **Database Optimization** (Day 4) - Indexes + query perf
4. **JWT Auth** (Day 4-5) - Secure endpoints
5. **Polish & QA** (Day 5-6) - Bug fixes, edge cases

**NOT in scope (defer):**
- All 13 remaining report components (too much UI work for 1 week)
- Mobile responsiveness (design-heavy)
- PDF/Excel export (complex library integration)
- E2E tests beyond smoke tests (time-intensive)

**Rationale:** 5 completed + tested reports >> 13 partial/untested reports. Build foundation for future work.

---

## Detailed Sprint Schedule

### Day 1: Testing Infrastructure Setup (6-8 hrs)

**Goal:** Establish unit + integration test patterns, achieve 30% code coverage

#### Tasks

1. **Backend Test Setup** (2 hrs)
   ```bash
   # Already have Jest, just need config
   npm run test backend -- --coverage
   ```
   - [ ] Create `tailor-order.service.spec.ts` (mock repository)
   - [ ] Create `reports.service.spec.ts` (query builder mocking)
   - [ ] Create `tailor-customer.service.spec.ts`
   - [ ] Mock TypeORM Repository for data layer
   - Template pattern:
     ```typescript
     describe('TailorOrderService', () => {
       let service: TailorOrderService;
       let mockRepo: Partial<Repository<TailorOrder>>;
     
       beforeEach(() => {
         mockRepo = {
           find: jest.fn(),
           findOne: jest.fn(),
           save: jest.fn()
         };
         service = new TailorOrderService(mockRepo as any);
       });
     
       it('should create order with generated order_number', async () => {
         const result = await service.create({...});
         expect(result.order_number).toMatch(/^ORD-\d{8}-\d{3}$/);
       });
     });
     ```

2. **Frontend Test Setup** (2 hrs)
   - [ ] Create `reports-api.service.spec.ts` (mock HttpClient)
   - [ ] Create `reports-dashboard.component.spec.ts` (test data binding)
   - [ ] Template:
     ```typescript
     describe('ReportsApiService', () => {
       let service: ReportsApiService;
       let httpMock: HttpTestingController;
     
       beforeEach(() => {
         TestBed.configureTestingModule({
           providers: [ReportsApiService],
           imports: [HttpClientTestingModule]
         });
         service = TestBed.inject(ReportsApiService);
         httpMock = TestBed.inject(HttpTestingController);
       });
     
       it('should call /reports/sales with date params', () => {
         service.getSalesReport('2025-05-01', '2025-05-31').subscribe();
         const req = httpMock.expectOne(req => 
           req.url.includes('/reports/sales')
         );
         expect(req.request.params.get('startDate')).toBe('2025-05-01');
       });
     });
     ```

3. **CI/Coverage Baseline** (1 hr)
   - [ ] Run `npm run test backend -- --coverage`
   - [ ] Document baseline coverage (e.g., "Services: 20%, Controllers: 5%")
   - [ ] Set target: 60% by end of sprint

4. **Create Test Utilities** (1 hr)
   - [ ] `apps/backend/src/test-utils/mocks.ts` - Mock factories
     ```typescript
     export const mockTailorOrder = (overrides?: Partial<TailorOrder>) => ({
       id: 1,
       order_number: 'ORD-20250518-001',
       customer_id: 1,
       total_price: 1000,
       status: OrderStatus.BOOKED,
       ...overrides
     });
     ```
   - [ ] `apps/frontend/src/test-utils/http-mock.ts` - HTTP response mocks

5. **Integration Test Template** (1 hr)
   - [ ] Create `apps/backend/src/modules/tailor-order/tailor-order.service.integration.spec.ts`
   - [ ] Test with real DB connection (test database)
   - [ ] Test order creation → validation → DB save flow

**Deliverables:**
- 6 new test files (3 backend, 3 frontend)
- 30+ test cases
- Coverage report baseline
- Test utilities for reuse
- Documentation: `TESTING.md` with patterns

---

### Day 2-3: Critical Reports UI Components (12-16 hrs)

**Goal:** Complete 5 most-used report components + connect to backend

#### Priority Report Components (by usage frequency)

1. ⭐⭐⭐ **Worker Earnings Report** (4 hrs)
   ```
   Most critical for business: Workers need payment
   ```
   - [ ] Create `worker-earnings-report.component.ts/html/scss`
   - [ ] Fetch from `GET /api/reports/worker-earnings`
   - [ ] Template:
     ```html
     <div class="report-container">
       <div class="filters">
         <date-range>
         <worker-select>
       </div>
       
       <cards>
         Total Owed: {{totalOwed}}
         Last 7 Days: {{last7DaysTotal}}
         By Task: {{byTask | json}}
       </cards>
       
       <table>
         | Worker | Task | Qty | Rate | Amount |
         | Jane   | CUT  | 15  | 50   | 750    |
       </table>
     </div>
     ```
   - [ ] Add to reports routes

2. ⭐⭐⭐ **Pending Work Report** (3 hrs)
   ```
   Operational: Track what's in progress
   ```
   - [ ] Create `pending-work-report.component.ts/html/scss`
   - [ ] Fetch from `GET /api/reports/pending-work`
   - [ ] Show tasks by status (ASSIGNED, IN_PROGRESS)
   - [ ] Sort by due date

3. ⭐⭐ **Order Status Summary** (2 hrs)
   ```
   Dashboard: At a glance order counts
   ```
   - [ ] Create `order-status-summary.component.ts`
   - [ ] Fetch from `GET /api/reports/order-status-summary`
   - [ ] Display as 6 cards (BOOKED, CUTTING, STITCHING, FINISHING, READY, DELIVERED)
   - [ ] Add bar chart showing trend

4. ⭐⭐ **Delivery Schedule Report** (3 hrs)
   ```
   Planning: See what's due when
   ```
   - [ ] Create `delivery-schedule-report.component.ts`
   - [ ] Fetch from `GET /api/reports/delivery-schedule`
   - [ ] Display as calendar or timeline
   - [ ] Filter by date range
   - [ ] Sort by priority (overdue first)

5. ⭐⭐ **Overdue Orders Report** (2 hrs)
   ```
   Critical alerts: Follow up on late orders
   ```
   - [ ] Create `overdue-orders-report.component.ts`
   - [ ] Fetch from `GET /api/reports/overdue-orders`
   - [ ] Red highlight for late orders
   - [ ] Days overdue column
   - [ ] Add customer contact info

#### Implementation Pattern (Per Component)

```typescript
// worker-earnings-report.component.ts
import { Component, OnInit } from '@angular/core';
import { ReportsApiService } from '../../../services/reports-api.service';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-worker-earnings-report',
  templateUrl: './worker-earnings-report.component.html',
  styleUrls: ['./worker-earnings-report.component.scss']
})
export class WorkerEarningsReportComponent implements OnInit {
  reportData: any[] = [];
  totalOwed: number = 0;
  chartData: any;
  filterForm: FormGroup;
  isLoading = false;
  error: string | null = null;

  constructor(
    private reportsApi: ReportsApiService,
    private fb: FormBuilder
  ) {
    this.filterForm = this.fb.group({
      startDate: [null],
      endDate: [null],
      workerId: [null]
    });
  }

  ngOnInit() {
    this.loadReport();
    this.filterForm.valueChanges.subscribe(() => this.loadReport());
  }

  loadReport() {
    this.isLoading = true;
    this.error = null;
    
    const { startDate, endDate, workerId } = this.filterForm.value;
    this.reportsApi.getWorkerEarningsReport(startDate, endDate, workerId)
      .subscribe({
        next: (data) => {
          this.reportData = data;
          this.totalOwed = data.reduce((sum: number, row: any) => sum + row.amount, 0);
          this.prepareChart();
          this.isLoading = false;
        },
        error: (err) => {
          this.error = 'Failed to load report';
          console.error(err);
          this.isLoading = false;
        }
      });
  }

  prepareChart() {
    const byWorker = this.groupByWorker(this.reportData);
    this.chartData = {
      labels: Object.keys(byWorker),
      datasets: [{
        label: 'Amount Owed (₹)',
        data: Object.values(byWorker)
      }]
    };
  }

  private groupByWorker(data: any[]) {
    return data.reduce((acc, row) => ({
      ...acc,
      [row.workerName]: (acc[row.workerName] || 0) + row.amount
    }), {});
  }
}
```

**HTML Template Pattern:**
```html
<div class="report-wrapper">
  <h2>Worker Earnings Report</h2>

  <!-- Filters -->
  <form [formGroup]="filterForm" class="filter-section">
    <div class="form-row">
      <p-calendar 
        formControlName="startDate"
        placeholder="From"
        [showIcon]="true"
      ></p-calendar>
      <p-calendar 
        formControlName="endDate"
        placeholder="To"
        [showIcon]="true"
      ></p-calendar>
      <p-dropdown
        formControlName="workerId"
        [options]="workers"
        optionLabel="name"
        optionValue="id"
        placeholder="All Workers"
      ></p-dropdown>
    </div>
  </form>

  <!-- Loading State -->
  <p-progressSpinner *ngIf="isLoading"></p-progressSpinner>

  <!-- Error State -->
  <p-message *ngIf="error" severity="error" [text]="error"></p-message>

  <!-- Metrics Cards -->
  <div class="metrics-row" *ngIf="!isLoading && !error">
    <p-card>
      <h3>Total Owed</h3>
      <p class="amount">₹{{ totalOwed | number }}</p>
    </p-card>
  </div>

  <!-- Chart -->
  <p-chart type="bar" [data]="chartData"></p-chart>

  <!-- Data Table -->
  <p-table [value]="reportData" [paginator]="true" [rows]="10">
    <ng-container pTemplate="header">
      <tr>
        <th>Worker</th>
        <th>Task Type</th>
        <th>Quantity</th>
        <th>Rate</th>
        <th>Amount</th>
      </tr>
    </ng-container>
    <ng-container pTemplate="body" let-row>
      <tr>
        <td>{{ row.workerName }}</td>
        <td>{{ row.taskType }}</td>
        <td>{{ row.qty }}</td>
        <td>₹{{ row.rate }}</td>
        <td class="amount">₹{{ row.amount }}</td>
      </tr>
    </ng-container>
  </p-table>
</div>
```

**Styling (SCSS) Pattern:**
```scss
.report-wrapper {
  padding: 20px;
  
  h2 {
    margin-bottom: 20px;
    color: #333;
  }

  .filter-section {
    background: #f5f5f5;
    padding: 15px;
    border-radius: 4px;
    margin-bottom: 20px;
    
    .form-row {
      display: flex;
      gap: 15px;
      flex-wrap: wrap;
      
      > * {
        flex: 1;
        min-width: 150px;
      }
    }
  }

  .metrics-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 15px;
    margin: 20px 0;
    
    p-card {
      h3 { margin: 0 0 10px 0; font-size: 14px; color: #666; }
      .amount { margin: 0; font-size: 24px; font-weight: bold; color: #007bff; }
    }
  }

  p-table {
    margin-top: 20px;
  }
}
```

**Routing Addition:**
```typescript
// admin.module.ts or reports.routes.ts
{
  path: 'worker-earnings',
  component: WorkerEarningsReportComponent
}
```

**Test Case (Day 3):**
```typescript
describe('WorkerEarningsReportComponent', () => {
  let component: WorkerEarningsReportComponent;
  let fixture: ComponentFixture<WorkerEarningsReportComponent>;
  let mockReportsApi: jasmine.SpyObj<ReportsApiService>;

  beforeEach(async () => {
    mockReportsApi = jasmine.createSpyObj('ReportsApiService', [
      'getWorkerEarningsReport'
    ]);
    await TestBed.configureTestingModule({
      declarations: [WorkerEarningsReportComponent],
      providers: [
        { provide: ReportsApiService, useValue: mockReportsApi }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(WorkerEarningsReportComponent);
    component = fixture.componentInstance;
  });

  it('should load worker earnings on init', (done) => {
    const mockData = [
      { workerName: 'Jane', taskType: 'CUTTING', qty: 15, rate: 50, amount: 750 }
    ];
    mockReportsApi.getWorkerEarningsReport.and.returnValue(of(mockData));
    
    fixture.detectChanges();
    
    fixture.whenStable().then(() => {
      expect(component.reportData).toEqual(mockData);
      expect(component.totalOwed).toBe(750);
      done();
    });
  });

  it('should display error on API failure', (done) => {
    mockReportsApi.getWorkerEarningsReport.and.returnValue(
      throwError(() => new Error('API Error'))
    );
    
    fixture.detectChanges();
    fixture.whenStable().then(() => {
      expect(component.error).toBeTruthy();
      done();
    });
  });
});
```

**Time Breakdown (Day 2-3):**
- Day 2 (7-8 hrs): Components 1-3 (worker earnings, pending work, order status)
- Day 3 (5-7 hrs): Components 4-5 (delivery schedule, overdue orders) + test all 5

**Deliverables:**
- 5 new report components (TS + HTML + SCSS)
- 15 test cases (3 per component)
- Routes registered
- Fully integrated with backend

---

### Day 4: Database Optimization + JWT Auth Setup (8-10 hrs)

**Goal:** Faster queries + secure endpoints

#### Part A: Database Indexing (2 hrs)

**Add indexes for FK lookups (most critical):**

```sql
-- apps/backend/src/migrations/001-add-indexes.sql
ALTER TABLE measurement ADD INDEX idx_customer_id (customer_id);
ALTER TABLE tailor_order ADD INDEX idx_customer_id (customer_id);
ALTER TABLE order_item ADD INDEX idx_order_id (order_id);
ALTER TABLE order_item ADD INDEX idx_measurement_id (measurement_id);
ALTER TABLE task_assignment ADD INDEX idx_order_item_id (order_item_id);
ALTER TABLE task_assignment ADD INDEX idx_worker_id (worker_id);
ALTER TABLE worker_rate ADD INDEX idx_worker_id (worker_id);
ALTER TABLE worker_payment ADD INDEX idx_worker_id (worker_id);
ALTER TABLE customer_payment ADD INDEX idx_order_id (order_id);
ALTER TABLE tailor_order ADD INDEX idx_status (status);
ALTER TABLE tailor_order ADD INDEX idx_created_at (created_at);
ALTER TABLE task_assignment ADD INDEX idx_status (status);

-- Composite indexes for common queries
ALTER TABLE order_item ADD INDEX idx_order_status (order_id, measurement_id);
ALTER TABLE task_assignment ADD INDEX idx_worker_status (worker_id, status);
```

**Verify performance:**
```bash
# Run before/after query timing
mysql> EXPLAIN SELECT * FROM tailor_order 
       INNER JOIN order_item ON tailor_order.id = order_item.order_id
       WHERE tailor_order.customer_id = 1;
# Should show "Using index" in Extra column after optimization
```

**Time: 30 min SQL + 30 min migration setup + 30 min testing**

#### Part B: JWT Authentication (6-8 hrs)

**1. Install dependencies (15 min)**
```bash
npm install @nestjs/jwt @nestjs/passport passport passport-jwt
npm install --save-dev @types/passport-jwt
```

**2. Create Auth Module (1.5 hrs)**

```typescript
// apps/backend/src/modules/auth/auth.module.ts
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy';
import { UserModule } from '../user/user.module';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'your-secret-key-change-in-prod',
      signOptions: { expiresIn: '7d' }
    }),
    UserModule
  ],
  providers: [AuthService, JwtStrategy],
  controllers: [AuthController]
})
export class AuthModule {}
```

```typescript
// apps/backend/src/modules/auth/auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.userService.findByEmail(email);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    
    // TODO: Compare hashed password (use bcrypt)
    if (user.password !== password) {
      throw new UnauthorizedException('Invalid credentials');
    }
    
    return user;
  }

  async login(user: any) {
    const payload = {
      email: user.email,
      sub: user.id,
      role: user.role
    };
    return {
      access_token: this.jwtService.sign(payload),
      user: { id: user.id, email: user.email, role: user.role }
    };
  }

  async validateToken(token: string) {
    try {
      return this.jwtService.verify(token);
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
```

```typescript
// apps/backend/src/modules/auth/jwt.strategy.ts
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'your-secret-key'
    });
  }

  async validate(payload: any) {
    return { userId: payload.sub, email: payload.email, role: payload.role };
  }
}
```

```typescript
// apps/backend/src/modules/auth/auth.controller.ts
import { Controller, Post, Body, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() { email, password }: { email: string; password: string }) {
    const user = await this.authService.validateUser(email, password);
    return this.authService.login(user);
  }
}
```

**3. Create Role Guard (45 min)**

```typescript
// apps/backend/src/guards/roles.guard.ts
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<string[]>('roles', context.getHandler());
    if (!requiredRoles) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !requiredRoles.includes(user.role)) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }
}
```

```typescript
// apps/backend/src/decorators/roles.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const Roles = (...roles: string[]) => SetMetadata('roles', roles);
```

**4. Apply Guard to Controllers (1.5 hrs)**

```typescript
// apps/backend/src/modules/tailor-order/tailor-order.controller.ts
import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../guards/jwt.guard';
import { RolesGuard } from '../../guards/roles.guard';
import { Roles } from '../../decorators/roles.decorator';

@Controller('tailor-order')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TailorOrderController {
  constructor(private readonly service: TailorOrderService) {}

  @Get()
  @Roles('admin', 'manager')
  findAll() {
    return this.service.findAll();
  }

  @Post()
  @Roles('admin', 'manager', 'staff')
  create(@Body() createOrderDto: CreateTailorOrderDto) {
    return this.service.create(createOrderDto);
  }
}
```

**5. Create JWT Guard (30 min)**

```typescript
// apps/backend/src/guards/jwt.guard.ts
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
```

**6. Update AppModule (30 min)**

```typescript
// apps/backend/src/app/app.module.ts
import { AuthModule } from '../modules/auth/auth.module';

@Module({
  imports: [
    // ... existing imports
    AuthModule  // Add this
  ]
})
export class AppModule {}
```

**7. Add .env variables (5 min)**

```
JWT_SECRET=your-super-secret-key-min-32-chars-change-in-prod!
JWT_EXPIRY=7d
```

**8. Test Auth Endpoints (1 hr)**

```typescript
// apps/backend/src/modules/auth/auth.service.spec.ts
describe('AuthService', () => {
  let service: AuthService;
  let mockUserService: any;
  let mockJwtService: any;

  beforeEach(() => {
    mockUserService = { findByEmail: jest.fn() };
    mockJwtService = { sign: jest.fn(), verify: jest.fn() };
    service = new AuthService(mockUserService, mockJwtService);
  });

  it('should return access token on valid login', async () => {
    const user = { id: 1, email: 'admin@test.com', password: 'pass', role: 'admin' };
    mockUserService.findByEmail.mockResolvedValue(user);
    mockJwtService.sign.mockReturnValue('token123');

    const result = await service.login(user);
    
    expect(result.access_token).toBe('token123');
    expect(result.user.role).toBe('admin');
  });

  it('should throw on invalid credentials', async () => {
    mockUserService.findByEmail.mockResolvedValue(null);
    
    await expect(
      service.validateUser('invalid@test.com', 'wrong')
    ).rejects.toThrow('Invalid credentials');
  });
});
```

**Frontend Integration (30 min):**

```typescript
// apps/frontend/src/services/auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { baseURL } from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUser$ = new BehaviorSubject<any>(null);
  
  constructor(private http: HttpClient) {
    this.loadUser();
  }

  login(email: string, password: string): Observable<any> {
    return new Observable(observer => {
      this.http.post(`${baseURL}/auth/login`, { email, password })
        .subscribe({
          next: (response: any) => {
            localStorage.setItem('token', response.access_token);
            localStorage.setItem('user', JSON.stringify(response.user));
            this.currentUser$.next(response.user);
            observer.next(response);
          },
          error: (err) => observer.error(err)
        });
    });
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUser$.next(null);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getCurrentUser() {
    return this.currentUser$.asObservable();
  }

  private loadUser() {
    const user = localStorage.getItem('user');
    if (user) this.currentUser$.next(JSON.parse(user));
  }
}
```

**Add JWT Interceptor (15 min):**

```typescript
// apps/frontend/src/services/jwt.interceptor.ts
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = this.authService.getToken();
    if (token) {
      req = req.clone({
        setHeaders: { Authorization: `Bearer ${token}` }
      });
    }
    return next.handle(req);
  }
}
```

Register in `app.config.ts`:
```typescript
providers: [
  { provide: HTTP_INTERCEPTORS, useClass: JwtInterceptor, multi: true }
]
```

**Time Breakdown:**
- Auth Module structure: 1.5 hrs
- JWT strategy + guards: 1.5 hrs
- Guard application to endpoints: 1.5 hrs
- Frontend integration: 1 hr
- Testing: 1.5 hrs
- Total: 6-7 hrs

**Deliverables:**
- 11 database indexes (2x query performance)
- JWT auth module (login endpoint)
- Role-based guards on all endpoints
- Frontend token storage + interceptor
- 12 test cases (auth + guard tests)
- `.env` template updated

---

### Day 5-6: Polish & QA (10-12 hrs)

#### Part A: Error Handling & Edge Cases (3-4 hrs)

1. **Global Exception Filter** (1 hr)
   ```typescript
   // apps/backend/src/filters/http-exception.filter.ts
   import { Catch, ExceptionFilter, HttpException, ArgumentsHost, HttpStatus } from '@nestjs/common';
   
   @Catch()
   export class AllExceptionsFilter implements ExceptionFilter {
     catch(exception: unknown, host: ArgumentsHost) {
       const ctx = host.switchToHttp();
       const response = ctx.getResponse();
       const status = exception instanceof HttpException
         ? exception.getStatus()
         : HttpStatus.INTERNAL_SERVER_ERROR;
   
       const message = exception instanceof HttpException
         ? exception.getResponse()
         : 'Internal server error';
   
       response.status(status).json({
         statusCode: status,
         timestamp: new Date().toISOString(),
         path: ctx.getRequest().url,
         message
       });
     }
   }
   ```
   - Register in main.ts: `app.useGlobalFilters(new AllExceptionsFilter())`

2. **Validation Pipes** (1 hr)
   ```typescript
   // In main.ts
   app.useGlobalPipes(new ValidationPipe({
     whitelist: true,
     forbidNonWhitelisted: true,
     transform: true,
   }));
   ```
   - Apply @IsEmail, @IsNotEmpty decorators to DTOs

3. **Frontend Error Messages** (1 hr)
   - Show toast notifications on error
   - Log errors to console + send to monitoring
   - User-friendly copy for common errors

4. **Null/Undefined Guards** (1 hr)
   - Add optional chaining in templates: `{{ data?.field }}`
   - Add null checks in service subscriptions

#### Part B: Smoke Tests (3-4 hrs)

**E2E Test Suite (Happy path only):**

```typescript
// apps/backend/test/e2e/tailor-order.e2e.spec.ts
describe('Tailor Order E2E', () => {
  let app: INestApplication;
  let token: string;

  beforeAll(async () => {
    const moduleFixture = Test.createTestingModule({
      imports: [AppModule]
    }).compile();

    app = (await moduleFixture).createNestApplication();
    await app.init();

    // Login to get token
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@test.com', password: 'admin123' });
    
    token = res.body.access_token;
  });

  it('POST /tailor-order should create order with items', () => {
    return request(app.getHttpServer())
      .post('/tailor-order')
      .set('Authorization', `Bearer ${token}`)
      .send({
        customer_id: 1,
        items: [{ garment_type: 'SHIRT', quantity: 1 }],
        delivery_date: '2025-06-01'
      })
      .expect(201)
      .expect((res) => {
        expect(res.body.order_number).toMatch(/^ORD-\d{8}-\d{3}$/);
      });
  });

  it('GET /reports/sales should return daily summaries', () => {
    return request(app.getHttpServer())
      .get('/reports/sales?startDate=2025-05-01&endDate=2025-05-31')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect((res) => {
        expect(Array.isArray(res.body)).toBe(true);
      });
  });

  afterAll(() => app.close());
});
```

**Frontend E2E (Protractor/Cypress - optional for 1 week):**
- Just add smoke test for login flow

#### Part C: Performance Profiling (2-3 hrs)

1. **API Response Times**
   ```bash
   # Measure before/after optimization
   ab -n 100 http://localhost:3000/api/reports/sales
   # Should see improvement after indexing
   ```

2. **Frontend Bundle Size**
   ```bash
   npm run build:frontend -- --stats-json
   npm install -g webpack-bundle-analyzer
   webpack-bundle-analyzer dist/apps/frontend/stats.json
   ```

3. **Database Query Times**
   ```sql
   SHOW VARIABLES LIKE 'slow_query_log';
   SET GLOBAL slow_query_log = 'ON';
   SET GLOBAL long_query_time = 2;
   # Run reports, check slow query log
   ```

#### Part D: Documentation & Final Setup (2-3 hrs)

1. **Update README with Testing**
   ```markdown
   ## Testing
   
   ### Unit Tests
   ```bash
   npm run test backend -- --coverage
   npm run test frontend -- --coverage
   ```
   
   ### E2E Tests
   ```bash
   npm run e2e backend
   ```
   
   ### Coverage Target
   - Services: 80%+
   - Controllers: 60%+
   - Components: 50%+
   ```

2. **Create TESTING.md** (already in Day 1 deliverables)

3. **Create DEPLOYMENT.md**
   ```markdown
   ## Production Deployment
   
   ### Pre-deployment Checklist
   - [ ] All tests passing
   - [ ] 60%+ coverage
   - [ ] No console errors
   - [ ] JWT_SECRET set in .env
   - [ ] Database indexes applied
   
   ### Build & Deploy
   ```bash
   npm run build:backend
   npm run build:frontend
   docker-compose up --build
   ```
   ```

4. **Create QUICKSTART.md for developers**

**Deliverables (Day 5-6):**
- Global error filter + error handling
- Validation pipes + decorators
- 8-10 E2E tests (critical flows)
- Performance profiling results
- Updated documentation (TESTING.md, DEPLOYMENT.md, QUICKSTART.md)
- 60%+ test coverage achieved

---

## Sprint Summary

| Day | Focus | Hours | Deliverables |
|-----|-------|-------|--------------|
| 1 | Testing infra | 6-8 | 6 test files, test utils, baseline coverage |
| 2-3 | Reports UI | 12-16 | 5 components, 15 tests, routes, integration |
| 4 | DB + Auth | 8-10 | 11 indexes, JWT module, guards, 12 tests |
| 5-6 | Polish & QA | 10-12 | Error handling, E2E tests, docs, 60% coverage |
| **Total** | | **36-46 hrs** | **Production-ready codebase** |

---

## Key Metrics (End of Sprint)

```
✅ Test Coverage: 60%+ (up from ~10%)
✅ API Response Time: <200ms (with indexes)
✅ Reports Components: 5 complete (out of 14 total)
✅ Authentication: JWT + role-based access
✅ Documentation: TESTING.md, DEPLOYMENT.md, QUICKSTART.md
✅ Bug Backlog: <5 known issues
```

---

## Post-Sprint Roadmap (Future Work)

### Sprint 2 (Week 2-3)
- [ ] Complete 8 remaining reports UI
- [ ] PDF/Excel export
- [ ] Mobile responsiveness
- [ ] Performance: Redis caching

### Sprint 3 (Week 4)
- [ ] Password hashing (bcrypt)
- [ ] Email verification
- [ ] Rate limiting
- [ ] Audit logs

### Sprint 4+ (Ongoing)
- [ ] E2E test suite (full coverage)
- [ ] Load testing
- [ ] Multi-tenancy (if needed)
- [ ] API versioning

---

## Dependencies & Blockers

**Critical Path:**
```
Day 1: Test Setup
  ↓
Day 2-3: Reports UI (depends on Day 1 patterns)
  ↓
Day 4: Auth (can run parallel with Day 2-3)
  ↓
Day 5-6: Final QA (depends on all above)
```

**No external blockers identified**

---

## Risk Mitigation

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|-----------|
| Tests too slow to run | Medium | High | Run tests in parallel; use jest --maxWorkers=4 |
| Report data volume too large | Low | High | Add pagination limit; optimize DB queries |
| JWT token not working | Low | Medium | Test with Postman before frontend integration |
| Missing dependencies | Low | Low | Run `npm ci` before starting |

---

## Success Criteria

✅ All unit tests passing  
✅ 60%+ code coverage  
✅ 5 reports fully functional  
✅ JWT auth working on all endpoints  
✅ No runtime errors in browser console  
✅ Database queries <200ms  
✅ Documentation complete  

---

## Questions for Clarification

Before starting, confirm:

1. **Database:** Can you apply migrations? Or need manual SQL?
2. **Environment:** .env template ready? Or create from scratch?
3. **User roles:** What roles exist? (admin, manager, staff, etc.)
4. **Test data:** Should I create seed script or use existing DB?
5. **Email:** Skip JWT email verification for now, or implement?

