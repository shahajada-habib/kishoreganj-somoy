import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';

import { NewsCardComponent } from '../../components/news-card/news-card.component';
import { SectionHeaderComponent } from '../../components/section-header/section-header.component';
import { NpStory, PublicNewsService } from '../../services/public-news.service';

/**
 * "সর্বশেষ" listing, rebuilt on the np-* design system (same lead + line-list
 * pattern as the category page). With no search query it shows the full
 * public feed, newest first; with a query it shows the /search results
 * instead, both mapped through PublicNewsService so category colours and
 * author profile links stay consistent with the rest of the site.
 */
@Component({
  selector: 'app-news-list',
  standalone: true,
  imports: [NewsCardComponent, SectionHeaderComponent],
  templateUrl: './news-list.component.html',
  styleUrl: './news-list.component.css'
})
export class NewsListComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly feed = inject(PublicNewsService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly searchResults = signal<NpStory[] | null>(null);
  protected readonly searching = signal(false);
  protected readonly skeletonCards = Array.from({ length: 6 });

  protected readonly searchQuery = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('q')?.trim() ?? '')),
    { initialValue: '' }
  );

  protected readonly loading = computed(() => this.feed.loading() || this.searching());

  protected readonly stories = computed<NpStory[]>(() =>
    this.searchQuery() ? this.searchResults() ?? [] : this.feed.stories()
  );

  protected readonly lead = computed<NpStory | null>(() => this.stories()[0] ?? null);
  protected readonly rest = computed(() => this.stories().slice(1, 31));

  constructor() {
    this.feed.load();
  }

  ngOnInit(): void {
    this.route.queryParamMap
      .pipe(
        map((params) => params.get('q')?.trim() ?? ''),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((query) => {
        if (!query) {
          this.searchResults.set(null);
          this.searching.set(false);
          return;
        }

        this.searching.set(true);
        this.feed.search(query).subscribe({
          next: (results) => {
            this.searchResults.set(results);
            this.searching.set(false);
          },
          error: () => {
            this.searchResults.set([]);
            this.searching.set(false);
          }
        });
      });
  }
}
