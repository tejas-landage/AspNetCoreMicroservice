import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { Product, CreateProductDto } from '../models/product.model';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private baseUrl = `${environment.apiGatewayUrl}/api/products`;

  constructor(private http: HttpClient) {}

  getAll(category?: string): Observable<Product[]> {
    let params = new HttpParams();
    if (category) params = params.set('category', category);
    return this.http.get<Product[]>(this.baseUrl, { params }).pipe(timeout(8000));
  }

  getById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/${id}`).pipe(timeout(8000));
  }

  create(dto: CreateProductDto): Observable<Product> {
    return this.http.post<Product>(this.baseUrl, dto).pipe(timeout(8000));
  }

  update(id: number, dto: CreateProductDto): Observable<Product> {
    return this.http.put<Product>(`${this.baseUrl}/${id}`, dto).pipe(timeout(8000));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(timeout(8000));
  }
}
