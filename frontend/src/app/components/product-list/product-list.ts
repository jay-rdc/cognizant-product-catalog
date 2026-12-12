import { HttpClient, httpResource } from '@angular/common/http';
import { Component, inject, linkedSignal, signal } from '@angular/core';
import { Product } from '../../shapes/product';
import { CurrencyPipe } from '@angular/common';
import { ProductForm } from '../product-form/product-form';

@Component({
  selector: 'app-product-list',
  styleUrl: './product-list.css',
  templateUrl: './product-list.html',
  imports: [CurrencyPipe, ProductForm],
})
export class ProductList {
  private readonly http = inject(HttpClient);

  protected readonly categories = httpResource<string[]>(() => '/api/categories');

  protected readonly category = linkedSignal<string[], string>({
    source: () => (this.categories.hasValue() ? this.categories.value() : []),
    computation: (list, previous) =>
      previous && list.includes(previous.value) ? previous.value : '',
  });

  protected readonly products = httpResource<Product[]>(() => {
    const category = this.category();
    return { url: '/api/products', params: category ? { category } : undefined };
  });

  protected readonly productList = linkedSignal<Product[] | undefined, Product[] | undefined>({
    source: () => (this.products.hasValue() ? this.products.value() : undefined),
    computation: (next, previous) => next ?? previous?.value,
  });

  protected readonly selectedProduct = signal<Product | null>(null);
  protected readonly formOpen = signal(false);
  protected readonly deletingIds = signal<ReadonlySet<string>>(new Set());
  protected readonly deleteError = signal('');

  protected deleteProduct(product: Product) {
    if (!confirm(`Delete "${product.name}"?`)) return;

    this.deletingIds.update((ids) => new Set(ids).add(product.id));
    this.deleteError.set('');

    this.http.delete(`/api/products/${product.id}`).subscribe({
      next: () => {
        this.stopDeleting(product.id);
        this.refresh();
      },
      error: () => {
        this.stopDeleting(product.id);
        this.deleteError.set(`Couldn't delete "${product.name}".`);
      },
    });
  }

  protected refresh() {
    this.products.reload();
    this.categories.reload();
  }

  private stopDeleting(id: string) {
    this.deletingIds.update((ids) => {
      const next = new Set(ids);
      next.delete(id);
      return next;
    });
  }
}
