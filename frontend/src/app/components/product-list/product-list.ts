import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { Product } from '../../shapes/product';
import { CurrencyPipe } from '@angular/common';

@Component({
  selector: 'app-product-list',
  styleUrl: './product-list.css',
  templateUrl: './product-list.html',
  imports: [CurrencyPipe],
})
export class ProductList {
  protected readonly products = httpResource<Product[]>(() => '/api/products');
}
