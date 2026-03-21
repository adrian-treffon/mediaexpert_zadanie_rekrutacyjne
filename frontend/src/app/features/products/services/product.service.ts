import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, switchMap, map } from 'rxjs';

export interface Product {
  code: string;
  name: string;
  price: number | string;
}

export interface ProductsPage {
  products: Product[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private baseUrl = '/api/products';
  private refresh$ = new BehaviorSubject<void>(undefined);

  constructor(private http: HttpClient) {}

  getProducts(pageNumber = 1, pageSize = 10): Observable<ProductsPage> {
    const params = new HttpParams()
      .set('pageNumber', pageNumber)
      .set('pageSize', pageSize);

    return this.refresh$.pipe(
      switchMap(() => this.http.get<Omit<ProductsPage, 'totalPages'>>(this.baseUrl, { params })),
      map(response => ({
        ...response,
        totalPages: Math.ceil(response.totalCount / response.pageSize),
      }))
    );
  }

  createProduct(product: Product): Observable<void> {
    return this.http.post<void>(this.baseUrl, product);
  }

  refresh() {
    this.refresh$.next();
  }
}