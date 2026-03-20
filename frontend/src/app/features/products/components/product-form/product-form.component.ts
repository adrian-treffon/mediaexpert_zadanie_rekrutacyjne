import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, NonNullableFormBuilder } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { catchError, of } from 'rxjs';
import { PriceInputDirective } from '../../../../shared/directives/price-input.directive';
import Decimal from 'decimal.js';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PriceInputDirective],
  templateUrl: './product-form.component.html',
  styles: [`.error { color:red; }`],
})
export class ProductFormComponent {
  private fb = inject(NonNullableFormBuilder);
  private productService = inject(ProductService);

  form = this.fb.group({
    code: ['', [Validators.required, Validators.maxLength(50)]],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    price: [0, [Validators.required]],
  });

  submitting = false;
  error: string | null = null;

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    
    this.submitting = true;
    this.error = null;

    const raw = this.form.getRawValue();
    const price = this.form.controls.price.value.toString().replace(/\s/g, '').replace(',', '.');
  
    this.productService.createProduct({ ...raw, price })
      .pipe(catchError(() => {
        this.error = 'Failed to create product';
        this.submitting = false;
        return of(null);
      }))
      .subscribe(() => {
        this.productService.refresh();
        this.form.reset();
        this.submitting = false;
      });
    } 
}