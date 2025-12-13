import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs/operators';
import { TooltipModule } from 'primeng/tooltip';

interface MenuItem {
  label: string;
  icon: string;
  route: string;
  badge?: number;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, TooltipModule, RouterLink],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent implements OnInit {
  isCollapsed = true;
  activeRoute = '';

  menuItems: MenuItem[] = [
    { label: 'Dashboard', icon: 'pi pi-home', route: '/admin/dashboard' },
    { label: 'Customers', icon: 'pi pi-users', route: '/admin/customers' },
    { label: 'Workers', icon: 'pi pi-id-card', route: '/admin/workers' },
    { label: 'Orders', icon: 'pi pi-shopping-bag', route: '/admin/orders' },
    { label: 'Tasks', icon: 'pi pi-list-check', route: '/admin/tasks' },
    { label: 'Payments', icon: 'pi pi-wallet', route: '/admin/payments' },
    { label: 'Expenses', icon: 'pi pi-money-bill', route: '/admin/expenses' },
    { label: 'Reports', icon: 'pi pi-chart-bar', route: '/admin/reports' },
  ];

  constructor(private router: Router) {
    // Set initial body class
    document.body.classList.add('sidebar-collapsed');
  }

  ngOnInit() {
    // Set initial active route
    this.activeRoute = this.router.url;
    
    // Listen to route changes
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.activeRoute = event.url;
      });
  }

  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
    if (this.isCollapsed) {
      document.body.classList.add('sidebar-collapsed');
    } else {
      document.body.classList.remove('sidebar-collapsed');
    }
  }

  isActive(route: string): boolean {
    return this.activeRoute.startsWith(route);
  }

  onItemClick(route: string) {
    this.router.navigate([route]);
  }

  logout() {
    // Clear local storage
    localStorage.clear();
    sessionStorage.clear();
    this.router.navigate(['/login']);
  }
} 