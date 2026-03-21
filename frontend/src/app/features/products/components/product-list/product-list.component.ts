import { Component, inject, computed, signal } from '@angular/core';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { CurrencyPipe } from '@angular/common';
import { ProductService, Product, ProductsPage } from '../../services/product.service';
import { map, catchError, of, startWith, switchMap } from 'rxjs';
import { ProductFormComponent } from '../product-form/product-form.component';

type State<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string };

const PAGE_SIZE = 10;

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
  currentPage = signal(1);

  private state = toSignal(
    toObservable(this.currentPage).pipe(
      switchMap(page =>
        this.productService.getProducts(page, PAGE_SIZE).pipe(
          map(data => ({ status: 'success', data }) as State<ProductsPage>),
          catchError(() => of({ status: 'error', message: 'Nie udało się załadować produktów' } as State<ProductsPage>)),
          startWith({ status: 'loading' } as State<ProductsPage>)
        )
      )
    )
  );

  loading  = computed(() => this.state()?.status === 'loading');
  error    = computed(() => this.state()?.status === 'error' ? (this.state() as any).message : null);
  page     = computed(() => this.state()?.status === 'success' ? (this.state() as { status: 'success'; data: ProductsPage }).data : null);
  products = computed(() => this.page()?.products ?? []);
  totalPages = computed(() => this.page()?.totalPages ?? 0);

  pages = computed(() => Array.from({ length: this.totalPages() }, (_, i) => i + 1));

  goTo(page: number) {
    this.currentPage.set(page);
  }
}