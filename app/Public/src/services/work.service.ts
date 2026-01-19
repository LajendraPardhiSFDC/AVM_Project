import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ApiConfig } from '../config/api.config';

@Injectable({
  providedIn: 'root'
})
export class WorkService {
  private baseUrl = ApiConfig.BASE_URL;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  // Work CRUD Operations
  getAllWorks(): Observable<any[]> {
    return this.http.get<any>(`${this.baseUrl}/Work`);
  }

  getWorkById(workId: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/Work/${workId}`, { headers: this.getHeaders() });
  }

  createWork(workData: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/Work`, workData, { headers: this.getHeaders() });
  }

  updateWork(workId: number, workData: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/Work/${workId}`, workData, { headers: this.getHeaders() });
  }

  deleteWork(workId: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/Work/${workId}`, { headers: this.getHeaders() });
  }

  searchWorks(searchCriteria: any): Observable<any[]> {
    return this.http.post<any[]>(`${this.baseUrl}/Work/search`, searchCriteria, { headers: this.getHeaders() });
  }

  getWorksByEmployee(employeeId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/Work/employee/${employeeId}`, { headers: this.getHeaders() });
  }

  // Work Assignment Operations
  updateAssignmentStatus(assignmentId: number, statusData: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/WorkAssignment/${assignmentId}/status`, statusData, { headers: this.getHeaders() });
  }

  // Download Works as Excel
  downloadExcel(filters?: any): Observable<Blob> {
    let url = `${this.baseUrl}/Work/excel`;
    
    if (filters && Object.keys(filters).length > 0) {
      const params = new URLSearchParams();
      
      if (filters.title) params.append('title', filters.title);
      if (filters.status) params.append('status', filters.status);
      if (filters.branchId) params.append('branchId', filters.branchId.toString());
      if (filters.employeeId) params.append('employeeId', filters.employeeId.toString());
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
    }
    
    return this.http.get(url, { 
      headers: this.getHeaders(), 
      responseType: 'blob' 
    });
  }
}

// TypeScript interfaces
export interface Work {
  id?: number;
  title: string;
  description?: string;
  work_date?: string | null;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  branchId?: number;
  createdAt?: string;
  updatedAt?: string;
  WorkAssignments?: WorkAssignment[];
  Branch?: {
    branchId: number;
    BraName: string;
  };
}

export interface WorkAssignment {
  id?: number;
  workId: number;
  employeeId: number;
  assignedDate: string;
  status: 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED';
  notes?: string;
  completionDate?: string;
  createdAt?: string;
  updatedAt?: string;
  Work?: Work;
  Employee?: {
    employeeId: number;
    EmpName: string;
  };
}
