import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfig } from '../config/api.config';

export interface TotalStock {
  StockId?: number;
  StockName?: string;
  TotalQty?: number;
  BalanceQty?: number;
  StockAddress?: string;
  StockEntryDate?: string;
}

@Injectable({
  providedIn: 'root'
})
export class StockService {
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

  getAllStocks(): Observable<TotalStock[]> {
    return this.http.get<TotalStock[]>(`${ApiConfig.BASE_URL}/TotalStock`, { headers: this.getHeaders() });
  }

  getStockById(stockId: number): Observable<TotalStock> {
    return this.http.get<TotalStock>(`${ApiConfig.BASE_URL}/TotalStock/${stockId}`, { headers: this.getHeaders() });
  }

  saveStock(stock: TotalStock): Observable<TotalStock> {
    return this.http.post<TotalStock>(`${ApiConfig.BASE_URL}/TotalStock`, stock, { headers: this.getHeaders() });
  }

  updateStock(stockId: number, stock: TotalStock): Observable<TotalStock> {
    return this.http.put<TotalStock>(`${ApiConfig.BASE_URL}/TotalStock/${stockId}`, stock, { headers: this.getHeaders() });
  }

  deleteStock(stockId: number): Observable<void> {
    return this.http.delete<void>(`${ApiConfig.BASE_URL}/TotalStock/${stockId}`, { headers: this.getHeaders() });
  }

  searchStocks(searchCriteria: any): Observable<TotalStock[]> {
    return this.http.post<TotalStock[]>(`${ApiConfig.BASE_URL}/TotalStock/search`, searchCriteria, { headers: this.getHeaders() });
  }

  downloadStockPDF(): Observable<Blob> {
    return this.http.get(`${ApiConfig.BASE_URL}/totalstock/pdf`, { 
      headers: this.getHeaders(),
      responseType: 'blob'
    });
  }
  
}



