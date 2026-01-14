import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfig } from '../config/api.config';

export interface Employee {
  employeeId?: number;
  branchId?: number;
  employeeTypeId?: number;
  EmpName?: string;
  EmpDoJ?: string;
  EmpAddress?: string;
  EmpPhone?: number;
  EmpDob?: string;
  Employee_Dob?: string;
  Branch?: any;
  EmployeeType?: any;
}

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    const headers: { [key: string]: string } = {
      'Content-Type': 'application/json'
    };
    const token = localStorage.getItem('token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return new HttpHeaders(headers);
  }

  getAllEmployees(): Observable<Employee[]> {
    return this.http.get<Employee[]>(`${ApiConfig.BASE_URL}/Employee`, { headers: this.getHeaders() });
  }

  getEmployeeById(employeeId: number): Observable<Employee> {
    return this.http.get<Employee>(`${ApiConfig.BASE_URL}/Employee/${employeeId}`, { headers: this.getHeaders() });
  }

  saveEmployee(employee: Employee): Observable<Employee> {
    return this.http.post<Employee>(`${ApiConfig.BASE_URL}/Employee`, employee, { headers: this.getHeaders() });
  }

  updateEmployee(employeeId: number, employee: Employee): Observable<Employee> {
    return this.http.put<Employee>(`${ApiConfig.BASE_URL}/Employee/${employeeId}`, employee, { headers: this.getHeaders() });
  }

  deleteEmployee(employeeId: number): Observable<void> {
    return this.http.delete<void>(`${ApiConfig.BASE_URL}/Employee/${employeeId}`, { headers: this.getHeaders() });
  }

  searchEmployees(searchCriteria: any): Observable<Employee[]> {
    return this.http.post<Employee[]>(`${ApiConfig.BASE_URL}/Employee/search`, searchCriteria, { headers: this.getHeaders() });
  }
}



