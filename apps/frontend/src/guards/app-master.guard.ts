import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { LocalstorageService } from '../services/localstorage.service';
import { USER_TOKEN_INFO } from '../common/keys';

@Injectable({
  providedIn: 'root'
})
export class AppMasterGuard implements CanActivate {
  menuItem: any;
  constructor(private router: Router, private storage: LocalstorageService ) { }
  canActivate(next: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> | Promise<boolean> | boolean {
    const user = this.storage.get(USER_TOKEN_INFO);
    if (user) {
      return true;
    } else {
      if (!user) {
        this.router.navigate(['/login']);
        return false;
      }
      return true;
    }
  }
}
