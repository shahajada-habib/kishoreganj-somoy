import { Component, OnInit, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

import { NewsCardComponent } from '../../components/news-card/news-card.component';
import { SectionHeaderComponent } from '../../components/section-header/section-header.component';
import { NpStory, PublicNewsService } from '../../services/public-news.service';

/**
 * Category listing page, rebuilt on the np-* design system: a section
 * header, a featured lead, then a responsive grid of NewsCards. Data comes
 * from the anonymous public feed; the route still carries the category
 * *name* (existing links depend on it), matched against the exact name the
 * API returned, so Unicode normalisation never becomes a comparison bug.
 */
@Component({
  selector: 'app-category',
  standalone: true,
  imports: [NewsCardComponent, SectionHeaderComponent],
  templateUrl: './category.component.html',
  styleUrl: './category.component.css'
})
export class CategoryComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly feed = inject(PublicNewsService);

  protected readonly loading = this.feed.loading;
  protected readonly skeletonCards = Array.from({ length: 6 });

  protected readonly name = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('name') ?? '')),
    { initialValue: '' }
  );

  protected readonly title = computed(() => this.name() || 'সংবাদ বিভাগ');

  /** Slug of the current category, for the family-colour accent. */
  protected readonly slug = computed(
    () => this.feed.categories().find((category) => category.name === this.name())?.slug ?? ''
  );

  protected readonly stories = computed<NpStory[]>(() =>
    this.feed.stories().filter((story) => story.categoryName === this.name())
  );

  protected readonly lead = computed<NpStory | null>(() => this.stories()[0] ?? null);
  protected readonly rest = computed(() => this.stories().slice(1, 13));

  ngOnInit(): void {
    this.feed.load();
  }
}
