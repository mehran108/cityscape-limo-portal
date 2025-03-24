import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent {
  isCollapsed = false;
  activeItem = '';

  menuItems = [
    { label: 'Dashboard', icon: 'pi pi-home', route: '/admin/dashboard' },
    { label: 'Bookings', icon: 'pi pi-calendar', route: '/bookings' },
    { label: 'Customers', icon: 'pi pi-users', route: '/customers' },
    // { label: 'Vehicles', icon: 'pi pi-car', route: '/admin/vehicles' },
    // { label: 'Settings', icon: 'pi pi-cog', route: '/admin/settings' }
  ];

  constructor(private router: Router) {
    // Set active item based on current route
    this.activeItem = this.router.url;
  }

  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
  }

  onItemClick(route: string) {
    this.activeItem = route;
    this.router.navigate([route]);
  }

  logout() {
    // Implement logout logic here
    this.router.navigate(['/login']);
  }
} 