import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd, RouterModule } from '@angular/router';
import { filter } from 'rxjs/operators';

interface Breadcrumb { label: string; url: string; }

const ROUTE_LABELS: Record<string, string> = {
  'dashboard':      'Dashboard',
  'customers':      'Customers',
  'workers':        'Workers',
  'orders':         'Orders',
  'tasks':          'Tasks',
  'payments':       'Payments',
  'expenses':       'Expenses',
  'reports':        'Reports',
  'form':           'Form',
  'details':        'Details',
  'history':        'History',
  'rates':          'Rates',
  'assign':         'Assign',
  'status':         'Status',
  'sales':          'Sales',
  'customer-dues':  'Customer Dues',
  'profit-loss':    'Profit & Loss',
  'worker-earnings':'Worker Earnings',
  'worker-dues':    'Worker Dues',
  'pending-work':   'Pending Work',
};

@Component({
  selector: 'app-top-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './top-header.component.html',
  styleUrls: ['./top-header.component.scss'],
})
export class TopHeaderComponent implements OnInit {
  @Output() menuToggle = new EventEmitter<void>();

  breadcrumbs: Breadcrumb[] = [];
  isDark = false;
  today = new Date();

  constructor(private router: Router) {}

  ngOnInit() {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') { this.applyTheme(true); }

    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(() => this.buildBreadcrumbs());

    this.buildBreadcrumbs();
  }

  private buildBreadcrumbs() {
    const urlWithoutQuery = this.router.url.split('?')[0];
    const segments = urlWithoutQuery.split('/').filter(s => s && s !== 'admin');
    let path = '/admin';
    this.breadcrumbs = segments.map(seg => {
      path += `/${seg}`;
      return { label: ROUTE_LABELS[seg] ?? seg, url: path };
    });
  }

  toggleTheme() { this.applyTheme(!this.isDark); }

  private applyTheme(dark: boolean) {
    this.isDark = dark;
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }
}
