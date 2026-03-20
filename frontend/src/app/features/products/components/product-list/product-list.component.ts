import { Component, inject, computed, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CurrencyPipe } from '@angular/common';
import { ProductService, Product } from '../../services/product.service';
import { map, catchError, of, startWith } from 'rxjs';
import { ProductFormComponent } from '../product-form/product-form.component';

type State<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string };

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CurrencyPipe, ProductFormComponent],
  templateUrl: './product-list.component.html',
  styles: [`.error { color:red; }`],
})
export class ProductListComponent {
  private productService = inject(ProductService);
  showForm = signal(false);

  private state = toSignal(
    this.productService.getProducts().pipe(
      map(data => ({ status: 'success', data }) as State<Product[]>),
      catchError(() => of({ status: 'error', message: 'Failed to load products' } as State<Product[]>)),
      startWith({ status: 'loading' } as State<Product[]>)
    )
  );

  loading = computed(() => this.state()?.status === 'loading');
  error = computed(() => this.state()?.status === 'error' ? (this.state() as any).message : null);
  products = computed(() => this.state()?.status === 'success' ? (this.state() as { status: 'success', data: Product[] }).data : []);
}