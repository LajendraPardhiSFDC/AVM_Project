import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfig } from '../config/api.config';

export interface EmployeeType {
  employeeTypeId?: number;
  employeeTypeName: string;
}

@Injectable({
  providedIn: 'root'
})
export class EmployeeTypeService {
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

  getAllEmployeeTypes(): Observable<EmployeeType[]> {
    return this.http.get<EmployeeType[]>(`${ApiConfig.BASE_URL}/Employeetype`, { headers: this.getHeaders() });
  }

  getEmployeeTypeById(employeeTypeId: number): Observable<EmployeeType> {
    return this.http.get<EmployeeType>(`${ApiConfig.BASE_URL}/Employeetype/${employeeTypeId}`, { headers: this.getHeaders() });
  }

  saveEmployeeType(employeeType: EmployeeType): Observable<EmployeeType> {
    return this.http.post<EmployeeType>(`${ApiConfig.BASE_URL}/Employeetype`, employeeType, { headers: this.getHeaders() });
  }

  updateEmployeeType(employeeTypeId: number, employeeType: EmployeeType): Observable<EmployeeType> {
    return this.http.put<EmployeeType>(`${ApiConfig.BASE_URL}/Employeetype/${employeeTypeId}`, employeeType, { headers: this.getHeaders() });
  }

  deleteEmployeeType(employeeTypeId: number): Observable<void> {
    return this.http.delete<void>(`${ApiConfig.BASE_URL}/Employeetype/${employeeTypeId}`, { headers: this.getHeaders() });
  }

  searchEmployeeTypes(searchCriteria: any): Observable<EmployeeType[]> {
    return this.http.post<EmployeeType[]>(`${ApiConfig.BASE_URL}/Employeetype/search`, searchCriteria, { headers: this.getHeaders() });
  }
}



