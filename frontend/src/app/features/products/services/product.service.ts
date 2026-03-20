import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, switchMap, map } from 'rxjs';

export interface Product {
  code: string;
  name: string;
  price: number | string;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private baseUrl = '/api/products';
  private refresh$ = new BehaviorSubject<void>(undefined);

  constructor(private http: HttpClient) {}

  getProducts(): Observable<Product[]> {
    return this.refresh$.pipe(
      switchMap(() => this.http.get<{ products: Product[] }>(this.baseUrl)),
      map(response => response.products)
    );
  }

  createProduct(product: Product): Observable<void> {
    console.log('Creating product:', product);
    return this.http.post<void>(this.baseUrl, product);
  }

  refresh() {
    this.refresh$.next();
  }
}