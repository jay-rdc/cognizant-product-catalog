import { httpResource } from '@angular/common/http';
import { Component, signal } from '@angular/core';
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
  protected readonly products = httpResource<Product[]>(() => '/api/products');
  protected readonly selectedProduct = signal<Product | null>(null);
  protected readonly formOpen = signal(false);
}
