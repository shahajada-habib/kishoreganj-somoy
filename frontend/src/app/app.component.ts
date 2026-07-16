import { Component, HostListener } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ToastContainerComponent } from './admin/components/toast-container/toast-container.component';
import { AuthService } from './auth/auth.service';
import { buildPublicDateLine } from './shared/bangla-date.util';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, RouterLink, RouterLinkActive, RouterOutlet, ToastContainerComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  protected searchTerm = '';
  protected isHeaderScrolled = false;
  protected readonly publicDate = buildPublicDateLine();

  constructor(private readonly router: Router, protected readonly auth: AuthService) {}

  protected isAdminRoute(): boolean {
    return this.router.url.startsWith('/admin');
  }

  /**
   * Routes that render their own header and footer (the design-system
   * public pages) and so must not get the global chrome as well.
   */
  protected hasOwnChrome(): boolean {
    return this.router.url.split('?')[0].startsWith('/v2');
  }

  @HostListener('window:scroll')
  protected onWindowScroll(): void {
    this.isHeaderScrolled = window.scrollY > 8;
  }

  protected submitSearch(): void {
    const query = this.searchTerm.trim();

    void this.router.navigate(['/news'], {
      queryParams: query ? { q: query } : {}
    });
  }
}
