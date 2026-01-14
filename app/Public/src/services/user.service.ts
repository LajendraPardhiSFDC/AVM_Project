import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../models/user.model';
import { ApiConfig } from '../config/api.config';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    const headers: { [key: string]: string } = {
      'Content-Type': 'application/json'
    };

    // Add authorization token if available
    const token = localStorage.getItem('token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return new HttpHeaders(headers);
  }

  // Get all users
  getAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(ApiConfig.ENDPOINTS.USERS, { headers: this.getHeaders() });
  }

  // Get user by ID
  getUserById(userId: number): Observable<User> {
    return this.http.get<User>(ApiConfig.ENDPOINTS.USERS_BY_ID(userId), { headers: this.getHeaders() });
  }

  // Create or update user
  saveUser(user: User): Observable<User> {
    return this.http.post<User>(ApiConfig.ENDPOINTS.USERS, user, { headers: this.getHeaders() });
  }

  // Delete user
  deleteUser(userId: number): Observable<void> {
    return this.http.delete<void>(ApiConfig.ENDPOINTS.USERS_BY_ID(userId), { headers: this.getHeaders() });
  }

  // Search users
  searchUsers(searchCriteria: any): Observable<User[]> {
    return this.http.post<User[]>(ApiConfig.ENDPOINTS.USERS_SEARCH, searchCriteria, { headers: this.getHeaders() });
  }

  // Get current user info
  getCurrentUserInfo(): Observable<any> {
    return this.http.get<any>(ApiConfig.ENDPOINTS.GET_ME, { headers: this.getHeaders() });
  }

  // Reset password
  resetPassword(newPassword: string): Observable<any> {
    return this.http.post<any>(
      ApiConfig.ENDPOINTS.RESET_PASSWORD,
      { userUserpassword: newPassword },
      { headers: this.getHeaders() }
    );
  }
}





