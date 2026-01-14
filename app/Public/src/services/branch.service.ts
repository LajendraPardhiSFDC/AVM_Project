import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfig } from '../config/api.config';

export interface Branch {
  branchId?: number;
  BraName?: string;
  BraAddress?: string;
}

@Injectable({
  providedIn: 'root'
})
export class BranchService {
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

  getAllBranches(): Observable<Branch[]> {
    return this.http.get<Branch[]>(`${ApiConfig.BASE_URL}/Branch`, { headers: this.getHeaders() });
  }

  getBranchById(branchId: number): Observable<Branch> {
    return this.http.get<Branch>(`${ApiConfig.BASE_URL}/Branch/${branchId}`, { headers: this.getHeaders() });
  }

  saveBranch(branch: Branch): Observable<Branch> {
    return this.http.post<Branch>(`${ApiConfig.BASE_URL}/Branch`, branch, { headers: this.getHeaders() });
  }

  updateBranch(branchId: number, branch: Branch): Observable<Branch> {
    return this.http.put<Branch>(`${ApiConfig.BASE_URL}/Branch/${branchId}`, branch, { headers: this.getHeaders() });
  }

  deleteBranch(branchId: number): Observable<void> {
    return this.http.delete<void>(`${ApiConfig.BASE_URL}/Branch/${branchId}`, { headers: this.getHeaders() });
  }

  searchBranches(searchCriteria: any): Observable<Branch[]> {
    return this.http.post<Branch[]>(`${ApiConfig.BASE_URL}/Branch/search`, searchCriteria, { headers: this.getHeaders() });
  }
}



