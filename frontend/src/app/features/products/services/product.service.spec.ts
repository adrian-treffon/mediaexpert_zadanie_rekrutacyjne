import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ProductService, Product, ProductsPage } from './product.service';
import { provideHttpClient } from '@angular/common/http';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        ProductService,
      ],
    });
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('getProducts', () => {
    it('should fetch products with default pagination', () => {
      const mockResponse = {
        products: [
          { code: 'P001', name: 'Product 1', price: 100 },
          { code: 'P002', name: 'Product 2', price: 200 },
        ],
        totalCount: 50,
        pageNumber: 1,
        pageSize: 10,
      };

      let result: ProductsPage | undefined;
      service.getProducts().subscribe((res) => {
        result = res;
      });

      const req = httpMock.expectOne(
        (request) =>
          request.url === '/api/products' &&
          request.params.get('pageNumber') === '1' &&
          request.params.get('pageSize') === '10'
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);

      expect(result?.products.length).toBe(2);
      expect(result?.totalPages).toBe(5); // ceil(50/10)
      expect(result?.pageNumber).toBe(1);
    });

    it('should fetch products with custom pagination', () => {
      const mockResponse = {
        products: [{ code: 'P001', name: 'Product 1', price: 100 }],
        totalCount: 75,
        pageNumber: 3,
        pageSize: 25,
      };

      let result: ProductsPage | undefined;
      service.getProducts(3, 25).subscribe((res) => {
        result = res;
      });

      const req = httpMock.expectOne(
        (request) =>
          request.url === '/api/products' &&
          request.params.get('pageNumber') === '3' &&
          request.params.get('pageSize') === '25'
      );
      req.flush(mockResponse);

      expect(result?.pageNumber).toBe(3);
      expect(result?.pageSize).toBe(25);
      expect(result?.totalPages).toBe(3); // ceil(75/25)
    });

    it('should calculate totalPages correctly', () => {
      const mockResponse = {
        products: [],
        totalCount: 33,
        pageNumber: 1,
        pageSize: 10,
      };

      let result: ProductsPage | undefined;
      service.getProducts().subscribe((res) => {
        result = res;
      });

      const req = httpMock.expectOne((request) => request.url === '/api/products');
      req.flush(mockResponse);

      expect(result?.totalPages).toBe(4); // ceil(33/10)
    });

    it('should handle empty results', () => {
      const mockResponse = {
        products: [],
        totalCount: 0,
        pageNumber: 1,
        pageSize: 10,
      };

      let result: ProductsPage | undefined;
      service.getProducts().subscribe((res) => {
        result = res;
      });

      const req = httpMock.expectOne((request) => request.url === '/api/products');
      req.flush(mockResponse);

      expect(result?.products.length).toBe(0);
      expect(result?.totalPages).toBe(0);
    });
  });

  describe('createProduct', () => {
    it('should create a product', () => {
      const newProduct: Product = {
        code: 'P003',
        name: 'New Product',
        price: 300,
      };

      let completed = false;
      service.createProduct(newProduct).subscribe(() => {
        completed = true;
      });

      const req = httpMock.expectOne((request) => request.url === '/api/products');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(newProduct);
      req.flush(null);

      expect(completed).toBe(true);
    });

    it('should handle product with string price', () => {
      const newProduct: Product = {
        code: 'P004',
        name: 'Product with String Price',
        price: '400',
      };

      let completed = false;
      service.createProduct(newProduct).subscribe(() => {
        completed = true;
      });

      const req = httpMock.expectOne((request) => request.url === '/api/products');
      expect(req.request.body.price).toBe('400');
      req.flush(null);

      expect(completed).toBe(true);
    });
  });

  describe('refresh', () => {
    it('should trigger a new API call when refresh is called', () => {
      const mockResponse = {
        products: [{ code: 'P001', name: 'Product 1', price: 100 }],
        totalCount: 10,
        pageNumber: 1,
        pageSize: 10,
      };

      let callCount = 0;
      service.getProducts().subscribe(() => {
        callCount++;
      });

      // First call
      const req1 = httpMock.expectOne((request) => request.url === '/api/products');
      req1.flush(mockResponse);

      expect(callCount).toBe(1);

      // Call refresh to trigger second call
      service.refresh();

      // Second call
      const req2 = httpMock.expectOne((request) => request.url === '/api/products');
      req2.flush(mockResponse);

      expect(callCount).toBe(2);
    });

    it('should refresh existing subscription', () => {
      const mockResponse = {
        products: [{ code: 'P001', name: 'Product 1', price: 100 }],
        totalCount: 10,
        pageNumber: 1,
        pageSize: 10,
      };

      let callCount = 0;
      const subscription = service.getProducts().subscribe((result) => {
        expect(result).toBeDefined();
        callCount++;
      });

      const req1 = httpMock.expectOne((request) => request.url === '/api/products');
      req1.flush(mockResponse);

      expect(callCount).toBe(1);

      // Refresh after first request
      service.refresh();

      const req2 = httpMock.expectOne((request) => request.url === '/api/products');
      req2.flush(mockResponse);

      expect(callCount).toBe(2);

      subscription.unsubscribe();
    });
  });

  describe('error handling', () => {
    it('should handle HTTP errors gracefully', () => {
      let errorReceived = false;
      let errorStatus = 0;

      service.getProducts().subscribe(
        () => {
          throw new Error('should have failed with 500 error');
        },
        (error) => {
          errorReceived = true;
          errorStatus = error.status;
        }
      );

      const req = httpMock.expectOne((request) => request.url === '/api/products');
      req.flush('Server error', { status: 500, statusText: 'Server Error' });

      expect(errorReceived).toBe(true);
      expect(errorStatus).toBe(500);
    });

    it('should handle 404 errors', () => {
      let errorReceived = false;
      let errorStatus = 0;

      service.createProduct({ code: 'P999', name: 'Invalid', price: 100 }).subscribe(
        () => {
          throw new Error('should have failed with 404 error');
        },
        (error) => {
          errorReceived = true;
          errorStatus = error.status;
        }
      );

      const req = httpMock.expectOne((request) => request.url === '/api/products');
      req.flush('Not found', { status: 404, statusText: 'Not Found' });

      expect(errorReceived).toBe(true);
      expect(errorStatus).toBe(404);
    });
  });
});
