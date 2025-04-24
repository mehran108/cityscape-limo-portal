import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../models/user.model';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient) {}

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.apiUrl);
  }

  getUser(id: number | undefined): Observable<User> {
    if (!id) {
      throw new Error('User ID is required');
    }
    return this.http.get<User>(`${this.apiUrl}/${id}`);
  }

  createUser(user: Omit<User, 'id'>): Observable<User> {
    return this.http.post<User>(this.apiUrl, user);
  }

  updateUser(id: number | undefined, user: Partial<User>): Observable<User> {
    if (!id) {
      throw new Error('User ID is required');
    }
    return this.http.put<User>(`${this.apiUrl}/${id}`, user);
  }

  deleteUser(id: number | undefined): Observable<void> {
    if (!id) {
      throw new Error('User ID is required');
    }
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
} 