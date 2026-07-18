import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';

import { ToastContainerComponent } from './admin/components/toast-container/toast-container.component';
import { SiteFooterComponent } from './public/components/site-footer/site-footer.component';
import { SiteHeaderComponent } from './public/components/site-header/site-header.component';
import { PublicNewsService } from './public/services/public-news.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, SiteHeaderComponent, SiteFooterComponent, ToastContainerComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  private readonly router = inject(Router);
  private readonly feed = inject(PublicNewsService);

  protected readonly categories = this.feed.categories;

  constructor() {
    // Header/footer need the category list on every public page.
    this.feed.load();
  }

  protected isAdminRoute(): boolean {
    return this.router.url.startsWith('/admin');
  }
}
