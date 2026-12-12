import { Component, input, inject, output, linkedSignal, signal } from '@angular/core';
import { Product } from '../../shapes/product';
import { HttpClient } from '@angular/common/http';
import { form, FormField, max, min, required, submit } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';

type ProductInput = Pick<Product, 'name' | 'category' | 'price'>;
const emptyProduct = (): ProductInput => ({ name: '', price: 0, category: '' });

@Component({
  selector: 'app-product-form',
  styleUrl: './product-form.css',
  templateUrl: './product-form.html',
  imports: [FormField],
})
export class ProductForm {
  private readonly http = inject(HttpClient);

  readonly product = input<Product | null>(null);
  readonly saved = output<Product>();
  readonly cancelled = output<void>();

  protected readonly model = linkedSignal<ProductInput>(() => {
    const p = this.product();
    return p ? { name: p.name, price: p.price, category: p.category } : emptyProduct();
  });

  protected readonly productForm = form(this.model, (schema) => {
    required(schema.name, { message: 'Name is required' });
    required(schema.category, { message: 'Category is required' });
    min(schema.price, 0, { message: 'Price cannot be negative' });
    max(schema.price, 99_999_999.99, { message: 'Price is too large' });
  });

  protected readonly saveError = signal('');

  protected onSubmit() {
    submit(this.productForm, async () => {
      this.saveError.set('');
      const existing = this.product();
      const request = existing
        ? this.http.put<Product>(`/api/products/${existing.id}`, this.model())
        : this.http.post<Product>('/api/products', this.model());

      try {
        this.saved.emit(await firstValueFrom(request));
      } catch {
        this.saveError.set("Couldn't save the product.");
      }
    });
  }

  protected onCancel() {
    this.cancelled.emit();
  }
}
