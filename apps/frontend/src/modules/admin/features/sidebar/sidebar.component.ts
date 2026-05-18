import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs/operators';
import { TooltipModule } from 'primeng/tooltip';

interface MenuItem {
  label: string;
  icon: string;
  route: string;
  badge?: number;
}

interface MenuGroup {
  label: string;
  items: MenuItem[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, TooltipModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent implements OnInit {
  isCollapsed = false;
  mobileOpen = false;
  activeRoute = '';

  menuGroups: MenuGroup[] = [
    {
      label: 'Operations',
      items: [
        { label: 'Dashboard', icon: 'pi pi-home',         route: '/admin/dashboard' },
        { label: 'Customers', icon: 'pi pi-users',        route: '/admin/customers' },
        { label: 'Workers',   icon: 'pi pi-id-card',      route: '/admin/workers' },
        { label: 'Orders',    icon: 'pi pi-shopping-bag', route: '/admin/orders' },
        { label: 'Tasks',     icon: 'pi pi-list-check',   route: '/admin/tasks' },
      ]
    },
    {
      label: 'Finance',
      items: [
        { label: 'Payments', icon: 'pi pi-wallet',      route: '/admin/payments' },
        { label: 'Expenses', icon: 'pi pi-money-bill',  route: '/admin/expenses' },
      ]
    },
    {
      label: 'Analytics',
      items: [
        { label: 'Reports', icon: 'pi pi-chart-bar', route: '/admin/reports' },
      ]
    }
  ];

  constructor(private router: Router) {}

  ngOnInit() {
    this.activeRoute = this.router.url;
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.activeRoute = event.url;
        this.mobileOpen = false;
      });
  }

  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
  }

  toggleMobile() {
    this.mobileOpen = !this.mobileOpen;
  }

  closeMobile() {
    this.mobileOpen = false;
  }

  isActive(route: string): boolean {
    if (route === '/admin/dashboard') {
      return this.activeRoute === '/admin/dashboard' || this.activeRoute === '/admin';
    }
    return this.activeRoute.startsWith(route);
  }

  onItemClick(route: string) {
    this.router.navigate([route]);
  }

  logout() {
    localStorage.clear();
    sessionStorage.clear();
    this.router.navigate(['/login']);
  }
}
