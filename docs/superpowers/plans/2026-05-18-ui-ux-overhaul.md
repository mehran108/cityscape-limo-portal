# UI/UX Overhaul Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the Tailor App frontend from a functional-but-dated admin UI into a modern, efficient, mobile-friendly management system without changing the tech stack.

**Architecture:** Keep Angular + PrimeNG + SCSS stack. Replace Bootstrap with CSS Grid/Flexbox. Introduce a single design token system (`_tokens.scss`). Overhaul layout (sidebar, top bar), then components (tables, dashboard, forms), then power features (dark mode, command palette, notifications).

**Tech Stack:** Angular 17+ standalone components, PrimeNG, SCSS, PrimeIcons, Chart.js (via PrimeNG p-chart)

---

## Status Legend
- ✅ Done
- 🔄 In Progress
- ⬜ Not Started

---

## File Map

| File | Action | Purpose |
|------|--------|---------|
| `apps/frontend/src/styles.scss` | Modify | Replace Bootstrap imports, add token vars, global resets |
| `apps/frontend/src/assets/styles/_tokens.scss` | Create | Single source of truth for all design tokens |
| `apps/frontend/src/assets/styles/_components.scss` | Create | Shared component styles (cards, badges, forms) |
| `apps/frontend/src/modules/admin/admin.component.html` | Modify | Add top header bar, restructure layout |
| `apps/frontend/src/modules/admin/admin.component.css` | Modify | Update layout grid, remove Bootstrap deps |
| `apps/frontend/src/modules/admin/features/sidebar/sidebar.component.html` | Modify | Add mobile drawer overlay, group menu items |
| `apps/frontend/src/modules/admin/features/sidebar/sidebar.component.scss` | Modify | Remove gradient bg, token-based colors, mobile drawer |
| `apps/frontend/src/modules/admin/features/sidebar/sidebar.component.ts` | Modify | Add mobileOpen state, overlay click handler |
| `apps/frontend/src/shared/components/top-header/top-header.component.ts` | Create | Breadcrumb + search trigger + user menu |
| `apps/frontend/src/shared/components/top-header/top-header.component.html` | Create | Header bar template |
| `apps/frontend/src/shared/components/top-header/top-header.component.scss` | Create | Header styles |
| `apps/frontend/src/modules/admin/features/tailor-order/tailor-order.component.html` | Modify | Card-based order list, inline status dropdown |
| `apps/frontend/src/modules/admin/features/tailor-order/tailor-order.component.css` | Modify | Card styles |
| `apps/frontend/src/modules/admin/features/tailor-order/tailor-order.component.ts` | Modify | Inline status update method |
| `apps/frontend/src/modules/admin/features/reports/reports-dashboard/reports-dashboard.component.html` | Modify | Add pipeline chart, activity feed |
| `apps/frontend/src/modules/admin/features/reports/reports-dashboard/reports-dashboard.component.ts` | Modify | Add chart data, order pipeline data |
| `apps/frontend/src/modules/admin/features/reports/reports-dashboard/reports-dashboard.component.css` | Modify | Dashboard grid layout |
| `apps/frontend/src/modules/admin/features/task-assignment/task-board/task-board.component.html` | Modify | Kanban column layout |
| `apps/frontend/src/modules/admin/features/task-assignment/task-board/task-board.component.ts` | Modify | Column grouping, drag-drop status update |
| `apps/frontend/src/modules/admin/features/task-assignment/task-board/task-board.component.css` | Modify | Kanban column styles |
| `apps/frontend/src/styles.scss` | Modify | Remove duplicate gradient table header block | ✅ T9 |
| `apps/frontend/src/modules/admin/features/tailor-customer/tailor-customer.component.html` | Modify | Remove PrimeFlex deps, add stat cards, fix page header alignment | ✅ T10 |
| `apps/frontend/src/modules/admin/features/tailor-customer/tailor-customer.component.css` | Modify | Complete component layout styles | ✅ T10 |
| `apps/frontend/src/modules/admin/features/worker/worker.component.html` | Modify | Add stat cards, fix search bar | ✅ T11 |
| `apps/frontend/src/modules/admin/features/worker/worker.component.css` | Modify | Layout and stat card styles | ✅ T11 |

---

## PHASE 3 — Module UI Fixes (added 2026-05-18)

### Task 9: Global Table Header Fix ✅
**Files:**
- Modify: `apps/frontend/src/styles.scss`

Removed duplicate `.p-datatable` block (lines 1054-1079) that overrode the correct flat header with a `linear-gradient(primary-50 → primary-100)` gradient, causing purple/indigo table headers across all modules.

### Task 10: Customer Module Overhaul ✅
**Files:**
- Modify: `apps/frontend/src/modules/admin/features/tailor-customer/tailor-customer.component.html`
- Modify: `apps/frontend/src/modules/admin/features/tailor-customer/tailor-customer.component.css`

Removed all PrimeFlex utility class dependencies (flex, justify-content-between, mb-4, text-4xl, etc.) causing broken layout (button overlapping title). Added 4-column KPI stat grid. Rewrote page header, filters bar, and table wrapper with semantic CSS classes.

### Task 11: Worker Module Overhaul ✅
**Files:**
- Modify: `apps/frontend/src/modules/admin/features/worker/worker.component.html`
- Modify: `apps/frontend/src/modules/admin/features/worker/worker.component.css`

Added 4-column stat cards row (Total/Active/Total Earnings/Avg Earnings). Rewrote search bar and layout without PrimeFlex. Added local search filter to avoid API calls on every keystroke. Fixed action button row overflow on small screens.

### Task 12: Customer Form Overhaul ✅
**Files:**
- Modify: `apps/frontend/src/modules/admin/features/tailor-customer/tailor-customer-form/tailor-customer-form.component.html`
- Modify: `apps/frontend/src/modules/admin/features/tailor-customer/tailor-customer-form/tailor-customer-form.component.css`

Replaced `p-card` with page-header + `.form-card`. Replaced PrimeFlex grid classes with CSS grid `.form-grid`. Updated measurement card to use design tokens. Added proper page header with icon, subtitle, save/cancel buttons in header.

### Task 13: Worker Form Overhaul ✅
**Files:**
- Modify: `apps/frontend/src/modules/admin/features/worker/worker-form/worker-form.component.html`
- Modify: `apps/frontend/src/modules/admin/features/worker/worker-form/worker-form.component.css`

Replaced `p-card` with page-header + `.form-card`. Replaced PrimeFlex grid/flex classes with CSS grid and flex. Added field labels with icons, styled checkbox row and field hint text.

### Task 14: Order Form Grid Fix ✅
**Files:**
- Modify: `apps/frontend/src/modules/admin/features/tailor-order/tailor-order-form/tailor-order-form.component.html`
- Modify: `apps/frontend/src/modules/admin/features/tailor-order/tailor-order-form/tailor-order-form.component.css`

Replaced PrimeFlex grid classes with named CSS grid classes (`order-grid`, `col-half`, `col-quarter`, `col-full`, `actions-split`, `btn-group`). Replaced hardcoded colors with design tokens. Added `amount-paid`, `amount-due` classes for balance breakdown.

---

## PHASE 1 — Design Foundation + Navigation

### Task 1: Design Token System ⬜

**Files:**
- Create: `apps/frontend/src/assets/styles/_tokens.scss`
- Modify: `apps/frontend/src/styles.scss`

- [ ] **Step 1: Create `_tokens.scss`**

```scss
// apps/frontend/src/assets/styles/_tokens.scss
:root {
  // Brand
  --color-brand-400: #818cf8;
  --color-brand-500: #6366f1;
  --color-brand-600: #4f46e5;
  --color-brand-700: #4338ca;

  // Surfaces
  --color-surface-0:   #ffffff;
  --color-surface-50:  #f8fafc;
  --color-surface-100: #f1f5f9;
  --color-surface-200: #e2e8f0;

  // Text
  --color-text-primary:   #0f172a;
  --color-text-secondary: #475569;
  --color-text-muted:     #94a3b8;
  --color-text-inverse:   #ffffff;

  // Semantic
  --color-success: #10b981;
  --color-success-bg: #ecfdf5;
  --color-warning: #f59e0b;
  --color-warning-bg: #fffbeb;
  --color-danger:  #ef4444;
  --color-danger-bg:  #fef2f2;
  --color-info:    #3b82f6;
  --color-info-bg: #eff6ff;

  // Borders
  --color-border:       #e2e8f0;
  --color-border-focus: var(--color-brand-500);

  // Radius
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  --radius-full: 9999px;

  // Shadows
  --shadow-xs: 0 1px 2px rgba(0,0,0,0.05);
  --shadow-sm: 0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04);
  --shadow-md: 0 4px 16px rgba(0,0,0,0.10), 0 2px 4px rgba(0,0,0,0.06);
  --shadow-lg: 0 8px 32px rgba(0,0,0,0.12), 0 4px 8px rgba(0,0,0,0.08);

  // Spacing
  --spacing-1: 0.25rem;
  --spacing-2: 0.5rem;
  --spacing-3: 0.75rem;
  --spacing-4: 1rem;
  --spacing-5: 1.25rem;
  --spacing-6: 1.5rem;
  --spacing-8: 2rem;
  --spacing-10: 2.5rem;
  --spacing-12: 3rem;

  // Layout
  --sidebar-width: 260px;
  --sidebar-collapsed-width: 72px;
  --topbar-height: 60px;

  // Transitions
  --transition-fast: 150ms ease;
  --transition-base: 250ms ease;
  --transition-slow: 350ms ease;

  // Typography
  --font-sans: 'Inter', system-ui, -apple-system, sans-serif;
  --font-size-xs:   0.75rem;
  --font-size-sm:   0.875rem;
  --font-size-base: 1rem;
  --font-size-lg:   1.125rem;
  --font-size-xl:   1.25rem;
  --font-size-2xl:  1.5rem;
  --font-size-3xl:  1.875rem;
  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;
  --line-height-tight: 1.25;
  --line-height-normal: 1.6;
}

// Dark mode overrides
[data-theme="dark"] {
  --color-surface-0:   #0f172a;
  --color-surface-50:  #1e293b;
  --color-surface-100: #334155;
  --color-surface-200: #475569;
  --color-text-primary:   #f8fafc;
  --color-text-secondary: #cbd5e1;
  --color-text-muted:     #64748b;
  --color-border:       #334155;
  --color-success-bg: #052e16;
  --color-warning-bg: #1c1400;
  --color-danger-bg:  #1a0000;
  --color-info-bg:    #0c1a3d;
}
```

- [ ] **Step 2: Create `_components.scss`**

```scss
// apps/frontend/src/assets/styles/_components.scss

// Page header
.page-header {
  padding: 0 0 var(--spacing-6) 0;
  border-bottom: 1px solid var(--color-border);
  margin-bottom: var(--spacing-8);
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--spacing-4);

  h1, .page-title {
    font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-bold);
    color: var(--color-text-primary);
    margin: 0;
    line-height: var(--line-height-tight);
  }

  .page-subtitle {
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
    margin-top: var(--spacing-1);
  }

  .page-actions {
    display: flex;
    gap: var(--spacing-2);
    align-items: center;
    flex-wrap: wrap;
  }
}

// Stat card
.stat-card {
  background: var(--color-surface-0);
  border-radius: var(--radius-lg);
  padding: var(--spacing-6);
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-sm);
  transition: box-shadow var(--transition-base), transform var(--transition-base);

  &:hover {
    box-shadow: var(--shadow-md);
    transform: translateY(-2px);
  }

  .stat-icon {
    width: 48px;
    height: 48px;
    border-radius: var(--radius-md);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.25rem;
    color: white;
    margin-bottom: var(--spacing-4);

    &.brand   { background: var(--color-brand-500); }
    &.success { background: var(--color-success); }
    &.warning { background: var(--color-warning); }
    &.danger  { background: var(--color-danger); }
    &.info    { background: var(--color-info); }
  }

  .stat-value {
    font-size: var(--font-size-3xl);
    font-weight: var(--font-weight-bold);
    color: var(--color-text-primary);
    line-height: 1;
    margin-bottom: var(--spacing-1);
  }

  .stat-label {
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
    font-weight: var(--font-weight-medium);
  }
}

// Content card
.content-card {
  background: var(--color-surface-0);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  overflow: hidden;

  .content-card-header {
    padding: var(--spacing-5) var(--spacing-6);
    border-bottom: 1px solid var(--color-border);
    background: var(--color-surface-50);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-4);

    h2, h3, .card-title {
      font-size: var(--font-size-base);
      font-weight: var(--font-weight-semibold);
      color: var(--color-text-primary);
      margin: 0;
    }
  }

  .content-card-body {
    padding: var(--spacing-6);
  }
}

// Status badge
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-1);
  padding: 0.25rem 0.625rem;
  border-radius: var(--radius-full);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-semibold);
  letter-spacing: 0.02em;
  text-transform: uppercase;

  &.badge-success { background: var(--color-success-bg); color: #065f46; }
  &.badge-warning { background: var(--color-warning-bg); color: #92400e; }
  &.badge-danger  { background: var(--color-danger-bg);  color: #991b1b; }
  &.badge-info    { background: var(--color-info-bg);    color: #1e40af; }
  &.badge-neutral { background: var(--color-surface-100); color: var(--color-text-secondary); }
}

// Form field
.form-field {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-1);
  margin-bottom: var(--spacing-5);

  .form-label {
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
    color: var(--color-text-secondary);
    display: flex;
    align-items: center;
    gap: var(--spacing-1);

    .required { color: var(--color-danger); }
  }

  .form-hint {
    font-size: var(--font-size-xs);
    color: var(--color-text-muted);
  }

  .form-error {
    font-size: var(--font-size-xs);
    color: var(--color-danger);
  }
}

// Empty state
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-12) var(--spacing-8);
  text-align: center;

  .empty-icon {
    font-size: 3rem;
    color: var(--color-text-muted);
    margin-bottom: var(--spacing-4);
    opacity: 0.5;
  }

  .empty-title {
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-primary);
    margin-bottom: var(--spacing-2);
  }

  .empty-description {
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
    max-width: 320px;
    margin-bottom: var(--spacing-6);
    line-height: var(--line-height-normal);
  }
}
```

- [ ] **Step 3: Update `styles.scss` — import tokens, remove Bootstrap**

In `apps/frontend/src/styles.scss`, add at the very top (before any other imports):

```scss
@import 'assets/styles/tokens';
@import 'assets/styles/components';
```

Remove or comment out any `@import 'bootstrap/...'` lines. Keep PrimeNG imports.

Also replace all gradient heading rules:
```scss
// REMOVE this pattern everywhere in styles.scss:
// background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
// -webkit-background-clip: text;
// -webkit-text-fill-color: transparent;

// REPLACE with:
h1, .page-title { color: var(--color-text-primary); }
```

- [ ] **Step 4: Commit**

```bash
git add apps/frontend/src/assets/styles/ apps/frontend/src/styles.scss
git commit -m "feat(ui): add design token system and shared component styles"
```

---

### Task 2: Sidebar Overhaul ⬜

**Files:**
- Modify: `apps/frontend/src/modules/admin/features/sidebar/sidebar.component.html`
- Modify: `apps/frontend/src/modules/admin/features/sidebar/sidebar.component.scss`
- Modify: `apps/frontend/src/modules/admin/features/sidebar/sidebar.component.ts`
- Modify: `apps/frontend/src/modules/admin/admin.component.html`
- Modify: `apps/frontend/src/modules/admin/admin.component.css`

- [ ] **Step 1: Read current sidebar files (reference before editing)**

Read: `sidebar.component.ts`, `sidebar.component.html`, `sidebar.component.scss`, `admin.component.css`

- [ ] **Step 2: Update `sidebar.component.ts` — add mobile state**

Add `mobileOpen = false` signal/property and `toggleMobile()` method. Export `toggleSidebar()` via `@Output() toggleRequest`. Add `@HostListener('document:keydown.escape')` to close mobile drawer.

Key additions:
```typescript
mobileOpen = false;

toggleMobile() { this.mobileOpen = !this.mobileOpen; }
closeMobile()  { this.mobileOpen = false; }
```

- [ ] **Step 3: Update `sidebar.component.html` — mobile drawer + menu groups**

Replace gradient background with surface color. Add overlay div for mobile. Group menu items into sections (Operations, Finance, Analytics):

```html
<!-- Mobile overlay -->
<div class="sidebar-overlay" [class.active]="mobileOpen" (click)="closeMobile()"></div>

<nav class="sidebar" [class.collapsed]="isCollapsed" [class.mobile-open]="mobileOpen">
  <!-- Header -->
  <div class="sidebar-header">
    <div class="sidebar-logo">
      <span class="logo-icon">✂</span>
      <span class="logo-text" *ngIf="!isCollapsed">Tailor App</span>
    </div>
    <button class="sidebar-toggle" (click)="toggleSidebar()">
      <i [class]="isCollapsed ? 'pi pi-chevron-right' : 'pi pi-chevron-left'"></i>
    </button>
  </div>

  <!-- Menu groups -->
  <div class="sidebar-body">
    <div class="menu-group">
      <span class="menu-group-label" *ngIf="!isCollapsed">Operations</span>
      <!-- menu items: Dashboard, Customers, Workers, Orders, Tasks -->
    </div>
    <div class="menu-group">
      <span class="menu-group-label" *ngIf="!isCollapsed">Finance</span>
      <!-- menu items: Payments, Expenses -->
    </div>
    <div class="menu-group">
      <span class="menu-group-label" *ngIf="!isCollapsed">Analytics</span>
      <!-- menu items: Reports -->
    </div>
  </div>

  <!-- Footer: user info + logout -->
  <div class="sidebar-footer">
    <!-- user avatar + name + logout -->
  </div>
</nav>
```

- [ ] **Step 4: Update `sidebar.component.scss` — white sidebar, token-based**

```scss
.sidebar-overlay {
  display: none;
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  z-index: 998;
  &.active { display: block; }
}

.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  width: var(--sidebar-width);
  background: var(--color-surface-0);
  border-right: 1px solid var(--color-border);
  box-shadow: var(--shadow-sm);
  z-index: 999;
  display: flex;
  flex-direction: column;
  transition: width var(--transition-base), transform var(--transition-base);
  overflow: hidden;

  &.collapsed { width: var(--sidebar-collapsed-width); }

  @media (max-width: 768px) {
    transform: translateX(-100%);
    &.mobile-open { transform: translateX(0); }
  }
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-4) var(--spacing-5);
  height: var(--topbar-height);
  border-bottom: 1px solid var(--color-border);
}

.logo-icon {
  font-size: 1.5rem;
  line-height: 1;
}

.logo-text {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-bold);
  color: var(--color-brand-600);
  white-space: nowrap;
}

.sidebar-toggle {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--color-text-muted);
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  &:hover { background: var(--color-surface-100); color: var(--color-text-primary); }
}

.sidebar-body {
  flex: 1;
  overflow-y: auto;
  padding: var(--spacing-4) 0;
}

.menu-group { margin-bottom: var(--spacing-4); }

.menu-group-label {
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  padding: var(--spacing-2) var(--spacing-5);
  display: block;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-3);
  padding: var(--spacing-3) var(--spacing-5);
  color: var(--color-text-secondary);
  text-decoration: none;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  transition: all var(--transition-fast);
  cursor: pointer;
  border-radius: 0;
  position: relative;

  i { font-size: 1.1rem; flex-shrink: 0; }

  &:hover {
    background: var(--color-surface-100);
    color: var(--color-text-primary);
  }

  &.active {
    background: rgba(99, 102, 241, 0.08);
    color: var(--color-brand-600);
    font-weight: var(--font-weight-semibold);

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 4px;
      bottom: 4px;
      width: 3px;
      background: var(--color-brand-500);
      border-radius: 0 3px 3px 0;
    }
  }
}

.menu-item-label {
  white-space: nowrap;
  overflow: hidden;
}

.sidebar-footer {
  padding: var(--spacing-4) var(--spacing-5);
  border-top: 1px solid var(--color-border);
}
```

- [ ] **Step 5: Update `admin.component.html` — add top header, hamburger**

```html
<div class="admin-layout">
  <!-- Hamburger for mobile (shown only <768px) -->
  <button class="hamburger-btn" (click)="sidebar.toggleMobile()">
    <i class="pi pi-bars"></i>
  </button>

  <app-sidebar #sidebar></app-sidebar>
  <app-top-header class="top-header-wrapper"></app-top-header>

  <div class="main-content">
    <router-outlet></router-outlet>
  </div>
</div>
```

- [ ] **Step 6: Update `admin.component.css` — remove Bootstrap, use tokens**

```css
.admin-layout {
  display: flex;
  min-height: 100vh;
  background: var(--color-surface-50);
}

.main-content {
  flex: 1;
  margin-left: var(--sidebar-width);
  margin-top: var(--topbar-height);
  padding: var(--spacing-8);
  transition: margin-left var(--transition-base);
  min-width: 0;
}

.top-header-wrapper {
  position: fixed;
  top: 0;
  left: var(--sidebar-width);
  right: 0;
  height: var(--topbar-height);
  z-index: 100;
  transition: left var(--transition-base);
}

.hamburger-btn {
  display: none;
  position: fixed;
  top: var(--spacing-4);
  left: var(--spacing-4);
  z-index: 1000;
  background: var(--color-brand-500);
  border: none;
  color: white;
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  cursor: pointer;
  font-size: 1.1rem;
}

@media (max-width: 768px) {
  .main-content {
    margin-left: 0;
    padding: var(--spacing-4);
    padding-top: calc(var(--topbar-height) + var(--spacing-4));
  }
  .top-header-wrapper { left: 0; }
  .hamburger-btn { display: flex; align-items: center; justify-content: center; }
}
```

- [ ] **Step 7: Commit**

```bash
git add apps/frontend/src/modules/admin/
git commit -m "feat(ui): overhaul sidebar — white bg, mobile drawer, menu groups"
```

---

### Task 3: Top Header Bar ⬜

**Files:**
- Create: `apps/frontend/src/shared/components/top-header/top-header.component.ts`
- Create: `apps/frontend/src/shared/components/top-header/top-header.component.html`
- Create: `apps/frontend/src/shared/components/top-header/top-header.component.scss`

- [ ] **Step 1: Create `top-header.component.ts`**

```typescript
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd, RouterModule } from '@angular/router';
import { filter } from 'rxjs/operators';

interface Breadcrumb { label: string; url: string; }

const ROUTE_LABELS: Record<string, string> = {
  'dashboard': 'Dashboard',
  'customers': 'Customers',
  'workers': 'Workers',
  'orders': 'Orders',
  'tasks': 'Tasks',
  'payments': 'Payments',
  'expenses': 'Expenses',
  'reports': 'Reports',
  'form': 'New',
  'details': 'Details',
  'history': 'History',
  'rates': 'Rates',
  'sales': 'Sales',
  'customer-dues': 'Customer Dues',
  'profit-loss': 'Profit & Loss',
  'worker-earnings': 'Worker Earnings',
  'worker-dues': 'Worker Dues',
  'pending-work': 'Pending Work',
};

@Component({
  selector: 'app-top-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './top-header.component.html',
  styleUrls: ['./top-header.component.scss'],
})
export class TopHeaderComponent implements OnInit {
  breadcrumbs: Breadcrumb[] = [];
  pageTitle = 'Dashboard';

  constructor(private router: Router) {}

  ngOnInit() {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => {
      this.buildBreadcrumbs();
    });
    this.buildBreadcrumbs();
  }

  private buildBreadcrumbs() {
    const url = this.router.url;
    const segments = url.split('/').filter(s => s && s !== 'admin');
    let path = '/admin';
    this.breadcrumbs = segments.map(seg => {
      path += `/${seg}`;
      return { label: ROUTE_LABELS[seg] ?? seg, url: path };
    });
    this.pageTitle = this.breadcrumbs[this.breadcrumbs.length - 1]?.label ?? 'Dashboard';
  }
}
```

- [ ] **Step 2: Create `top-header.component.html`**

```html
<header class="top-header">
  <div class="breadcrumb">
    <a routerLink="/admin/dashboard" class="breadcrumb-home">
      <i class="pi pi-home"></i>
    </a>
    <ng-container *ngFor="let crumb of breadcrumbs; let last = last">
      <span class="breadcrumb-separator">
        <i class="pi pi-chevron-right"></i>
      </span>
      <a [routerLink]="crumb.url" class="breadcrumb-item" [class.active]="last">
        {{ crumb.label }}
      </a>
    </ng-container>
  </div>

  <div class="header-right">
    <span class="current-date">{{ today | date:'MMM d, yyyy' }}</span>
  </div>
</header>
```

Add `today = new Date();` to the component.

- [ ] **Step 3: Create `top-header.component.scss`**

```scss
.top-header {
  height: var(--topbar-height);
  background: var(--color-surface-0);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--spacing-6);
  box-shadow: var(--shadow-xs);
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: var(--spacing-2);
  font-size: var(--font-size-sm);
}

.breadcrumb-home {
  color: var(--color-text-muted);
  text-decoration: none;
  &:hover { color: var(--color-brand-500); }
}

.breadcrumb-separator {
  color: var(--color-text-muted);
  font-size: 0.6rem;
}

.breadcrumb-item {
  color: var(--color-text-muted);
  text-decoration: none;
  font-weight: var(--font-weight-medium);
  &:hover { color: var(--color-brand-500); }
  &.active { color: var(--color-text-primary); }
}

.header-right {
  display: flex;
  align-items: center;
  gap: var(--spacing-4);
}

.current-date {
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
  font-weight: var(--font-weight-medium);
}
```

- [ ] **Step 4: Register in `admin.module.ts`**

Import `TopHeaderComponent` and add to the imports/declarations or use in `admin.component.ts` imports array.

- [ ] **Step 5: Commit**

```bash
git add apps/frontend/src/shared/components/top-header/
git commit -m "feat(ui): add top header bar with breadcrumb navigation"
```

---

## PHASE 2 — Component Overhaul

### Task 4: Orders List — Card Layout + Inline Status ⬜

**Files:**
- Modify: `apps/frontend/src/modules/admin/features/tailor-order/tailor-order.component.html`
- Modify: `apps/frontend/src/modules/admin/features/tailor-order/tailor-order.component.css`
- Modify: `apps/frontend/src/modules/admin/features/tailor-order/tailor-order.component.ts`

- [ ] **Step 1: Read current files**

Read all three files before editing.

- [ ] **Step 2: Add `updateStatus()` method to component**

```typescript
readonly statuses = ['BOOKED','CUTTING','STITCHING','FINISHING','READY','DELIVERED'];

updateStatus(order: any, newStatus: string) {
  this.apiService.updateOrderStatus(order.id, newStatus).subscribe({
    next: () => {
      order.status = newStatus;
      this.messageService.add({ severity:'success', summary:'Status updated', life: 2000 });
    },
    error: () => {
      this.messageService.add({ severity:'error', summary:'Failed to update status' });
    }
  });
}
```

- [ ] **Step 3: Replace table HTML with card grid**

Replace `p-table` block with:

```html
<div class="orders-grid">
  <div class="order-card" *ngFor="let order of orders">
    <div class="order-card-top">
      <div class="order-id">#{{ order.order_number }}</div>
      <p-dropdown
        [options]="statusOptions"
        [(ngModel)]="order.status"
        (onChange)="updateStatus(order, $event.value)"
        [style]="{'min-width':'130px'}"
        appendTo="body">
        <ng-template pTemplate="selectedItem">
          <span class="status-badge" [ngClass]="getStatusClass(order.status)">
            {{ order.status }}
          </span>
        </ng-template>
      </p-dropdown>
    </div>

    <div class="order-customer">
      <div class="customer-avatar">{{ order.customer_name?.charAt(0) }}</div>
      <div>
        <div class="customer-name">{{ order.customer_name }}</div>
        <div class="customer-phone">{{ order.customer_phone }}</div>
      </div>
    </div>

    <div class="order-meta">
      <div class="meta-item">
        <i class="pi pi-calendar"></i>
        <span>Due: {{ order.delivery_date | date:'MMM d' }}</span>
      </div>
      <div class="meta-item" [class.overdue]="getDaysLeft(order) < 0">
        <i class="pi pi-clock"></i>
        <span>{{ getDaysLeftLabel(order) }}</span>
      </div>
    </div>

    <div class="order-financials">
      <div class="financial-row">
        <span class="fin-label">Total</span>
        <span class="fin-value">₨ {{ order.total_price | number }}</span>
      </div>
      <div class="financial-row">
        <span class="fin-label">Paid</span>
        <span class="fin-value success">₨ {{ order.advance_paid | number }}</span>
      </div>
      <div class="financial-row" *ngIf="(order.total_price - order.advance_paid) > 0">
        <span class="fin-label">Due</span>
        <span class="fin-value danger">₨ {{ (order.total_price - order.advance_paid) | number }}</span>
      </div>
    </div>

    <div class="order-actions">
      <button pButton icon="pi pi-eye" class="p-button-text p-button-sm"
        (click)="viewDetails(order)" pTooltip="View Details"></button>
      <button pButton icon="pi pi-pencil" class="p-button-text p-button-sm"
        (click)="editOrder(order)" pTooltip="Edit"
        *ngIf="order.status === 'BOOKED'"></button>
      <button pButton icon="pi pi-trash" class="p-button-text p-button-sm p-button-danger"
        (click)="confirmDelete(order)" pTooltip="Delete"></button>
    </div>
  </div>
</div>
```

- [ ] **Step 4: Add card CSS**

```css
.orders-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: var(--spacing-4);
}

.order-card {
  background: var(--color-surface-0);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--spacing-5);
  box-shadow: var(--shadow-sm);
  transition: box-shadow var(--transition-base), transform var(--transition-base);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-4);
}

.order-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.order-card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.order-id {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-primary);
}

.order-customer {
  display: flex;
  align-items: center;
  gap: var(--spacing-3);
}

.customer-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--color-brand-500);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: var(--font-weight-bold);
  flex-shrink: 0;
}

.customer-name { font-weight: var(--font-weight-semibold); color: var(--color-text-primary); }
.customer-phone { font-size: var(--font-size-sm); color: var(--color-text-muted); }

.order-meta {
  display: flex;
  gap: var(--spacing-4);
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.meta-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-1);
  &.overdue { color: var(--color-danger); font-weight: var(--font-weight-medium); }
}

.order-financials {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-1);
  padding: var(--spacing-3);
  background: var(--color-surface-50);
  border-radius: var(--radius-md);
}

.financial-row {
  display: flex;
  justify-content: space-between;
  font-size: var(--font-size-sm);
}

.fin-label { color: var(--color-text-muted); }
.fin-value { font-weight: var(--font-weight-semibold); color: var(--color-text-primary); }
.fin-value.success { color: var(--color-success); }
.fin-value.danger  { color: var(--color-danger); }

.order-actions {
  display: flex;
  gap: var(--spacing-1);
  justify-content: flex-end;
  border-top: 1px solid var(--color-border);
  padding-top: var(--spacing-3);
}
```

- [ ] **Step 5: Commit**

```bash
git add apps/frontend/src/modules/admin/features/tailor-order/
git commit -m "feat(ui): orders list — card grid layout with inline status update"
```

---

### Task 5: Dashboard — Data Visualization ⬜

**Files:**
- Modify: `apps/frontend/src/modules/admin/features/reports/reports-dashboard/reports-dashboard.component.html`
- Modify: `apps/frontend/src/modules/admin/features/reports/reports-dashboard/reports-dashboard.component.ts`
- Modify: `apps/frontend/src/modules/admin/features/reports/reports-dashboard/reports-dashboard.component.css`

- [ ] **Step 1: Read current dashboard files**

- [ ] **Step 2: Add chart data + order pipeline to component**

```typescript
import { ChartData, ChartOptions } from 'chart.js';

revenueChartData: ChartData;
revenueChartOptions: ChartOptions;
orderPipeline: { status: string; count: number; color: string; }[] = [];

// Call in loadData():
buildRevenueChart(orders: any[]) {
  const last7 = this.getLast7DaysLabels();
  const revenue = last7.map(day => this.revenueForDay(orders, day.date));
  this.revenueChartData = {
    labels: last7.map(d => d.label),
    datasets: [{
      label: 'Revenue',
      data: revenue,
      backgroundColor: 'rgba(99,102,241,0.12)',
      borderColor: '#6366f1',
      borderWidth: 2,
      fill: true,
      tension: 0.4,
    }]
  };
  this.revenueChartOptions = {
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false } },
      y: { grid: { color: '#f1f5f9' }, beginAtZero: true }
    },
    responsive: true,
    maintainAspectRatio: false,
  };
}

buildPipeline(orders: any[]) {
  const statuses = [
    { status: 'BOOKED',    color: '#3b82f6' },
    { status: 'CUTTING',   color: '#8b5cf6' },
    { status: 'STITCHING', color: '#f59e0b' },
    { status: 'FINISHING', color: '#6366f1' },
    { status: 'READY',     color: '#10b981' },
    { status: 'DELIVERED', color: '#64748b' },
  ];
  this.orderPipeline = statuses.map(s => ({
    ...s,
    count: orders.filter(o => o.status === s.status).length
  }));
}

getLast7DaysLabels() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push({ label: d.toLocaleDateString('en', {weekday:'short'}), date: d });
  }
  return days;
}

revenueForDay(orders: any[], date: Date) {
  return orders
    .filter(o => new Date(o.created_at).toDateString() === date.toDateString())
    .reduce((sum, o) => sum + (o.advance_paid || 0), 0);
}
```

- [ ] **Step 3: Update dashboard HTML**

Replace static report-card grid with:

```html
<!-- KPI Row -->
<div class="kpi-grid">
  <div class="stat-card" *ngFor="let kpi of kpiCards">
    <div class="stat-icon" [ngClass]="kpi.colorClass">
      <i [class]="'pi ' + kpi.icon"></i>
    </div>
    <div class="stat-value">{{ kpi.value }}</div>
    <div class="stat-label">{{ kpi.label }}</div>
  </div>
</div>

<!-- Pipeline + Today's Deliveries -->
<div class="dashboard-row">
  <div class="content-card flex-60">
    <div class="content-card-header">
      <h3 class="card-title">Order Pipeline</h3>
    </div>
    <div class="content-card-body">
      <div class="pipeline-row" *ngFor="let stage of orderPipeline">
        <span class="pipeline-label">{{ stage.status }}</span>
        <div class="pipeline-bar-bg">
          <div class="pipeline-bar" [style.width.%]="getPipelinePct(stage.count)"
            [style.background]="stage.color"></div>
        </div>
        <span class="pipeline-count">{{ stage.count }}</span>
      </div>
    </div>
  </div>

  <div class="content-card flex-40">
    <div class="content-card-header">
      <h3 class="card-title">Today's Deliveries</h3>
    </div>
    <div class="content-card-body">
      <div *ngFor="let order of todaysDeliveries" class="delivery-row">
        <span class="order-num">#{{ order.order_number }}</span>
        <span class="cust-name">{{ order.customer_name }}</span>
        <span class="status-badge badge-success">READY</span>
      </div>
      <div *ngIf="!todaysDeliveries.length" class="empty-state" style="padding:2rem">
        <div class="empty-icon"><i class="pi pi-check-circle"></i></div>
        <div class="empty-title">All clear today</div>
      </div>
    </div>
  </div>
</div>

<!-- Revenue Chart -->
<div class="content-card" style="margin-top: var(--spacing-6)">
  <div class="content-card-header">
    <h3 class="card-title">Revenue — Last 7 Days</h3>
  </div>
  <div class="content-card-body">
    <div style="height: 220px">
      <p-chart type="line" [data]="revenueChartData" [options]="revenueChartOptions"
        height="220"></p-chart>
    </div>
  </div>
</div>

<!-- Quick links to reports -->
<div class="reports-grid" style="margin-top: var(--spacing-6)">
  <a class="report-link-card" routerLink="/admin/reports/sales">...</a>
  <!-- ... other report links -->
</div>
```

- [ ] **Step 4: Update dashboard CSS**

```css
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: var(--spacing-4);
  margin-bottom: var(--spacing-6);
}

.dashboard-row {
  display: flex;
  gap: var(--spacing-6);
  margin-bottom: var(--spacing-6);
}

.flex-60 { flex: 60; }
.flex-40 { flex: 40; }

.pipeline-row {
  display: flex;
  align-items: center;
  gap: var(--spacing-3);
  padding: var(--spacing-2) 0;
}

.pipeline-label {
  width: 90px;
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  font-weight: var(--font-weight-medium);
}

.pipeline-bar-bg {
  flex: 1;
  height: 8px;
  background: var(--color-surface-100);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.pipeline-bar {
  height: 100%;
  border-radius: var(--radius-full);
  transition: width 0.6s ease;
  min-width: 4px;
}

.pipeline-count {
  width: 24px;
  text-align: right;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-primary);
}

.delivery-row {
  display: flex;
  align-items: center;
  gap: var(--spacing-3);
  padding: var(--spacing-3) 0;
  border-bottom: 1px solid var(--color-border);
  font-size: var(--font-size-sm);
}

.order-num { font-weight: var(--font-weight-bold); color: var(--color-brand-500); }
.cust-name { flex: 1; color: var(--color-text-primary); }

@media (max-width: 768px) {
  .dashboard-row { flex-direction: column; }
}
```

- [ ] **Step 5: Commit**

```bash
git add apps/frontend/src/modules/admin/features/reports/reports-dashboard/
git commit -m "feat(ui): dashboard — pipeline chart, revenue graph, today's deliveries"
```

---

### Task 6: Task Board — Kanban Columns ⬜

**Files:**
- Modify: `apps/frontend/src/modules/admin/features/task-assignment/task-board/task-board.component.html`
- Modify: `apps/frontend/src/modules/admin/features/task-assignment/task-board/task-board.component.ts`
- Modify: `apps/frontend/src/modules/admin/features/task-assignment/task-board/task-board.component.css`

- [ ] **Step 1: Read current task board files**

- [ ] **Step 2: Add column grouping to component**

```typescript
readonly COLUMNS = [
  { key: 'ASSIGNED',    label: 'Assigned',    icon: 'pi-inbox',    color: '#3b82f6' },
  { key: 'IN_PROGRESS', label: 'In Progress', icon: 'pi-spin pi-spinner', color: '#f59e0b' },
  { key: 'COMPLETED',   label: 'Completed',   icon: 'pi-check',    color: '#10b981' },
];

getTasksForColumn(status: string): any[] {
  return this.tasks.filter(t => t.status === status);
}

getDaysActive(task: any): number {
  const assigned = new Date(task.assigned_date);
  return Math.floor((Date.now() - assigned.getTime()) / 86400000);
}

getDaysSeverity(days: number): string {
  if (days <= 2) return 'success';
  if (days <= 7) return 'warning';
  return 'danger';
}

moveTask(task: any, newStatus: string) {
  this.apiService.updateTaskStatus(task.id, newStatus).subscribe({
    next: () => { task.status = newStatus; },
    error: () => { this.messageService.add({ severity:'error', summary:'Update failed' }); }
  });
}
```

- [ ] **Step 3: Replace list HTML with kanban columns**

```html
<div class="kanban-board">
  <div class="kanban-column" *ngFor="let col of COLUMNS">
    <div class="kanban-col-header" [style.border-top-color]="col.color">
      <div class="col-title">
        <i [class]="'pi ' + col.icon" [style.color]="col.color"></i>
        {{ col.label }}
      </div>
      <span class="col-count">{{ getTasksForColumn(col.key).length }}</span>
    </div>

    <div class="kanban-cards">
      <div class="task-card" *ngFor="let task of getTasksForColumn(col.key)"
        [ngClass]="'age-' + getDaysSeverity(getDaysActive(task))">
        
        <div class="task-card-header">
          <span class="task-worker">{{ task.worker_name }}</span>
          <span class="task-days" [ngClass]="'badge-' + getDaysSeverity(getDaysActive(task))">
            {{ getDaysActive(task) }}d
          </span>
        </div>

        <div class="task-order">
          Order #{{ task.order_number }}
          <span class="task-garment">{{ task.garment_type }}</span>
        </div>

        <div class="task-rate">₨ {{ task.rate }} / piece</div>

        <div class="task-actions">
          <button pButton label="Start" icon="pi pi-play"
            class="p-button-text p-button-sm p-button-success"
            *ngIf="col.key === 'ASSIGNED'"
            (click)="moveTask(task, 'IN_PROGRESS')"></button>
          <button pButton label="Done" icon="pi pi-check"
            class="p-button-text p-button-sm p-button-success"
            *ngIf="col.key === 'IN_PROGRESS'"
            (click)="moveTask(task, 'COMPLETED')"></button>
          <button pButton icon="pi pi-trash"
            class="p-button-text p-button-sm p-button-danger"
            (click)="deleteTask(task)"></button>
        </div>
      </div>

      <div *ngIf="!getTasksForColumn(col.key).length" class="kanban-empty">
        <i class="pi pi-inbox"></i>
        <span>No tasks</span>
      </div>
    </div>
  </div>
</div>
```

- [ ] **Step 4: Add kanban CSS**

```css
.kanban-board {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--spacing-5);
  align-items: start;
}

.kanban-column {
  background: var(--color-surface-50);
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 1px solid var(--color-border);
}

.kanban-col-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-4) var(--spacing-5);
  background: var(--color-surface-0);
  border-bottom: 1px solid var(--color-border);
  border-top: 3px solid transparent;
}

.col-title {
  display: flex;
  align-items: center;
  gap: var(--spacing-2);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-primary);
}

.col-count {
  background: var(--color-surface-100);
  border-radius: var(--radius-full);
  padding: 0.1rem 0.5rem;
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-secondary);
}

.kanban-cards {
  padding: var(--spacing-3);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-3);
}

.task-card {
  background: var(--color-surface-0);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--spacing-4);
  box-shadow: var(--shadow-xs);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-3);
}

.task-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.task-worker {
  font-weight: var(--font-weight-semibold);
  font-size: var(--font-size-sm);
  color: var(--color-text-primary);
}

.task-days {
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-bold);
  padding: 0.15rem 0.4rem;
  border-radius: var(--radius-full);
}

.task-order {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.task-garment {
  margin-left: var(--spacing-2);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-primary);
}

.task-rate {
  font-size: var(--font-size-sm);
  color: var(--color-success);
  font-weight: var(--font-weight-medium);
}

.task-actions {
  display: flex;
  gap: var(--spacing-1);
  justify-content: flex-end;
}

.kanban-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-2);
  padding: var(--spacing-8);
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

@media (max-width: 768px) {
  .kanban-board { grid-template-columns: 1fr; }
}
```

- [ ] **Step 5: Commit**

```bash
git add apps/frontend/src/modules/admin/features/task-assignment/
git commit -m "feat(ui): task board — kanban column layout with inline status moves"
```

---

## PHASE 3 — Polish

### Task 7: Dark Mode Toggle ⬜

**Files:**
- Modify: `apps/frontend/src/shared/components/top-header/top-header.component.html`
- Modify: `apps/frontend/src/shared/components/top-header/top-header.component.ts`
- Modify: `apps/frontend/src/assets/styles/_tokens.scss` (already has dark vars)

- [ ] **Step 1: Add theme toggle to top header component**

```typescript
isDark = false;

ngOnInit() {
  const saved = localStorage.getItem('theme');
  if (saved === 'dark') { this.applyTheme(true); }
}

toggleTheme() { this.applyTheme(!this.isDark); }

applyTheme(dark: boolean) {
  this.isDark = dark;
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  localStorage.setItem('theme', dark ? 'dark' : 'light');
}
```

- [ ] **Step 2: Add toggle button to header HTML**

```html
<button class="theme-toggle" (click)="toggleTheme()" [title]="isDark ? 'Light mode' : 'Dark mode'">
  <i [class]="isDark ? 'pi pi-sun' : 'pi pi-moon'"></i>
</button>
```

- [ ] **Step 3: Commit**

```bash
git add apps/frontend/src/shared/components/top-header/ apps/frontend/src/assets/styles/
git commit -m "feat(ui): dark mode toggle with localStorage persistence"
```

---

### Task 8: Consolidate Duplicate CSS ⬜

**Files:**
- Modify: All feature component CSS files — remove duplicated `.page-header`, `.summary-card`, `.card-header` rules and replace with `_components.scss` classes

- [ ] **Step 1: Grep for duplicates**

```bash
grep -r "background: linear-gradient.*-webkit-background-clip: text" apps/frontend/src --include="*.css" --include="*.scss" -l
grep -r "\.card-header" apps/frontend/src --include="*.css" -l
grep -r "\.summary-card" apps/frontend/src --include="*.css" -l
```

- [ ] **Step 2: In each file found, remove the duplicate rules**

Replace duplicated `.page-header`, `.card-header`, `.summary-card`, gradient-text h1 rules with references to shared classes from `_components.scss`. Component-specific overrides are fine — full redefinitions are not.

- [ ] **Step 3: Remove Bootstrap import from styles.scss**

```bash
grep -n "bootstrap" apps/frontend/src/styles.scss
```

Comment out or remove the Bootstrap import line. Test that layout still works (uses CSS Grid/Flex from admin.component.css now).

- [ ] **Step 4: Commit**

```bash
git add apps/frontend/src/
git commit -m "refactor(ui): remove CSS duplication, drop Bootstrap, use shared token-based classes"
```

---

## Completion Tracker

| Task | Status | Files Changed |
|------|--------|---------------|
| T1: Design tokens | ✅ | `assets/styles/_tokens.scss`, `assets/styles/_components.scss`, `styles.scss` |
| T2: Sidebar overhaul | ✅ | `sidebar.component.ts`, `sidebar.component.html`, `sidebar.component.scss`, `styles.scss` |
| T3: Top header bar | ✅ | `shared/components/top-header/top-header.component.*`, `admin.component.html`, `admin.component.css`, `admin.module.ts` |
| T4: Orders card list | ✅ | `tailor-order.component.ts`, `tailor-order.component.html`, `tailor-order.component.css` |
| T5: Dashboard viz | ✅ | `reports-dashboard.component.ts`, `reports-dashboard.component.html`, `reports-dashboard.component.css` |
| T6: Kanban task board | ✅ | `task-board.component.ts`, `task-board.component.html`, `task-board.component.css` |
| T7: Dark mode | ✅ | `top-header.component.ts` (included in T3), `_tokens.scss` |
| T8: CSS cleanup | ✅ | `styles.scss` (table header, dialog header, badges, pagination, p-card header), `tailor-order-form.component.css`, `project.json` (Bootstrap removed) |
