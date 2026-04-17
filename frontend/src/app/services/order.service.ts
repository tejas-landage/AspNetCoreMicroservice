import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { Order, CreateOrderDto } from '../models/order.model';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private baseUrl = `${environment.apiGatewayUrl}/api/orders`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Order[]> {
    return this.http.get<Order[]>(this.baseUrl).pipe(timeout(8000));
  }

  getById(id: number): Observable<Order> {
    return this.http.get<Order>(`${this.baseUrl}/${id}`).pipe(timeout(8000));
  }

  create(dto: CreateOrderDto): Observable<Order> {
    return this.http.post<Order>(this.baseUrl, dto).pipe(timeout(8000));
  }

  update(id: number, dto: CreateOrderDto): Observable<Order> {
    return this.http.put<Order>(`${this.baseUrl}/${id}`, dto).pipe(timeout(8000));
  }

  updateStatus(id: number, status: string): Observable<Order> {
    return this.http.patch<Order>(`${this.baseUrl}/${id}/status`, { status }).pipe(timeout(8000));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(timeout(8000));
  }
}
