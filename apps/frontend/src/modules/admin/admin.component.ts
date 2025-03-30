/* eslint-disable @angular-eslint/prefer-standalone */
import { Component } from '@angular/core';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'app-admin',
  standalone: false,
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css'],
})
export class AdminComponent {
  // menuItems: MenuItem[];
  

  constructor() {
    // this.menuItems = [
    //   {
    //     label: 'Bookings',
    //     icon: 'pi pi-calendar',
    //     routerLink: ['/bookings'],
    //   },
    //   {
    //     label: 'Customers',
    //     icon: 'pi pi-users',
    //     routerLink: ['/customers'],
    //   },
    // ];
  }
}
