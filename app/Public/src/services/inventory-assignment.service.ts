import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfig } from '../config/api.config';

export interface InventoryAssignment {
  assignmentId?: number;
  assignmentDate?: string;
  assignedQuantity: number;
  returnDate?: string;
  returnedQuantity?: number;
  status?: string;
  remarks?: string;
  employeeId: number;
  stockId: number;
  Employee?: any;
  TotalStock?: any;
}

@Injectable({
  providedIn: 'root'
})
export class InventoryAssignmentService {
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

  getAllAssignments(): Observable<InventoryAssignment[]> {
    return this.http.get<InventoryAssignment[]>(`${ApiConfig.BASE_URL}/InventoriesAssignment`, { headers: this.getHeaders() });
  }

  getAssignmentById(assignmentId: number): Observable<InventoryAssignment> {
    return this.http.get<InventoryAssignment>(`${ApiConfig.BASE_URL}/InventoriesAssignment/${assignmentId}`, { headers: this.getHeaders() });
  }

  saveAssignment(assignment: InventoryAssignment): Observable<InventoryAssignment> {
    return this.http.post<InventoryAssignment>(`${ApiConfig.BASE_URL}/InventoriesAssignment`, assignment, { headers: this.getHeaders() });
  }

  updateAssignment(assignmentId: number, assignment: InventoryAssignment): Observable<InventoryAssignment> {
    return this.http.put<InventoryAssignment>(`${ApiConfig.BASE_URL}/InventoriesAssignment/${assignmentId}`, assignment, { headers: this.getHeaders() });
  }

  deleteAssignment(assignmentId: number): Observable<void> {
    return this.http.delete<void>(`${ApiConfig.BASE_URL}/InventoriesAssignment/${assignmentId}`, { headers: this.getHeaders() });
  }

  searchAssignments(searchCriteria: any): Observable<InventoryAssignment[]> {
    return this.http.post<InventoryAssignment[]>(`${ApiConfig.BASE_URL}/InventoriesAssignment/search`, searchCriteria, { headers: this.getHeaders() });
  }

  returnInventory(assignmentId: number, returnData: { returnedQuantity: number; returnDate?: string; remarks?: string }): Observable<InventoryAssignment> {
    return this.http.post<InventoryAssignment>(`${ApiConfig.BASE_URL}/InventoriesAssignment/${assignmentId}/return`, returnData, { headers: this.getHeaders() });
  }

  getAssignmentsByEmployee(employeeId: number): Observable<InventoryAssignment[]> {
    return this.http.get<InventoryAssignment[]>(`${ApiConfig.BASE_URL}/InventoriesAssignment/employee/${employeeId}`, { headers: this.getHeaders() });
  }

  getAssignmentsByStock(stockId: number): Observable<InventoryAssignment[]> {
    return this.http.get<InventoryAssignment[]>(`${ApiConfig.BASE_URL}/InventoriesAssignment/stock/${stockId}`, { headers: this.getHeaders() });
  }
}
