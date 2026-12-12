import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <header class="app-header">
      <div class="container">
        <h1>Product Catalog</h1>
      </div>
    </header>
    <main class="container">
      <router-outlet />
    </main>
  `,
  styles: `
    .container {
      width: min(1040px, 100% - 32px);
      margin-inline: auto;
    }

    .app-header {
      margin-bottom: 32px;
      border-bottom: 1px solid var(--border);
      background: var(--surface);

      h1 {
        padding-block: 18px;
        font-size: 20px;
        font-weight: 650;
      }
    }

    main {
      padding-bottom: 48px;
    }
  `,
})
export class App {}
