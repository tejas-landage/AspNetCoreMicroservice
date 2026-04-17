import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { InventoryItem, AdjustStockDto, InventoryStats } from '../models/inventory.model';

@Injectable({ providedIn: 'root' })
export class InventoryService {
  private readonly baseUrl = `${environment.apiGatewayUrl}/api/inventory`;

  constructor(private http: HttpClient) {}

  getAll(status?: string, category?: string): Observable<InventoryItem[]> {
    const params: Record<string, string> = {};
    if (status)   params['status']   = status;
    if (category) params['category'] = category;
    return this.http.get<InventoryItem[]>(this.baseUrl, { params }).pipe(timeout(8000));
  }

  getById(id: number): Observable<InventoryItem> {
    return this.http.get<InventoryItem>(`${this.baseUrl}/${id}`).pipe(timeout(8000));
  }

  getLowStock(): Observable<InventoryItem[]> {
    return this.http.get<InventoryItem[]>(`${this.baseUrl}/low-stock`).pipe(timeout(8000));
  }

  adjustStock(id: number, dto: AdjustStockDto): Observable<InventoryItem> {
    return this.http.patch<InventoryItem>(`${this.baseUrl}/${id}/adjust`, dto).pipe(timeout(8000));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(timeout(8000));
  }

  getStats(): Observable<InventoryStats> {
    return this.http.get<InventoryStats>(`${this.baseUrl}/stats`).pipe(timeout(8000));
  }
}
