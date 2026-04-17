import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Customer, CreateCustomerDto, CustomerStats } from '../models/customer.model';

@Injectable({ providedIn: 'root' })
export class CustomerService {
  private readonly baseUrl = `${environment.apiGatewayUrl}/api/customers`;

  constructor(private http: HttpClient) {}

  getAll(status?: string): Observable<Customer[]> {
    const params: Record<string, string> = {};
    if (status) params['status'] = status;
    return this.http.get<Customer[]>(this.baseUrl, { params }).pipe(timeout(8000));
  }

  getById(id: number): Observable<Customer> {
    return this.http.get<Customer>(`${this.baseUrl}/${id}`).pipe(timeout(8000));
  }

  create(dto: CreateCustomerDto): Observable<Customer> {
    return this.http.post<Customer>(this.baseUrl, dto).pipe(timeout(8000));
  }

  update(id: number, dto: CreateCustomerDto): Observable<Customer> {
    return this.http.put<Customer>(`${this.baseUrl}/${id}`, dto).pipe(timeout(8000));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(timeout(8000));
  }

  getStats(): Observable<CustomerStats> {
    return this.http.get<CustomerStats>(`${this.baseUrl}/stats`).pipe(timeout(8000));
  }
}
