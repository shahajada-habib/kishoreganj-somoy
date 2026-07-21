import { Component, OnInit, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AdSlotComponent } from '../../components/ad-slot/ad-slot.component';
import { BreakingNewsTickerComponent, NpTickerItem } from '../../components/breaking-news-ticker/breaking-news-ticker.component';
import { BylineComponent } from '../../components/byline/byline.component';
import { NpStory, PublicNewsService } from '../../services/public-news.service';

/** One category block in the main column: a label, a lead, and a mix of
 *  small-image and text-only items. */
interface NpGroup {
  name: string;
  slug: string;
  link: string;
  lead: NpStory | null;
  withImage: NpStory[];
  textOnly: NpStory[];
}

/**
 * Homepage, BBC.com-style: a persistent two-column layout — a main column
 * where every category flows continuously (a labelled group per category:
 * an image lead, a couple of small-image items, then text-only headlines),
 * and a sticky right rail of the most-read stories (text only). The page is
 * near-monochrome: no coloured category pills, only hairline dividers and
 * plain uppercase labels. Header/footer/ticker come from the app shell.
 */
@Component({
  selector: 'app-home-v2',
  standalone: true,
  imports: [RouterLink, AdSlotComponent, BreakingNewsTickerComponent, BylineComponent],
  templateUrl: './home-v2.component.html',
  styleUrl: './home-v2.component.css'
})
export class HomeV2Component implements OnInit {
  private readonly feed = inject(PublicNewsService);

  protected readonly loading = this.feed.loading;
  protected readonly skeletonRows = Array.from({ length: 6 });

  protected readonly ticker = computed<NpTickerItem[]>(() => {
    const items = this.feed.breaking().map((label) => ({ label }));
    return items.length ? items : [{ label: 'এই মুহূর্তে কোনো ব্রেকিং সংবাদ নেই' }];
  });

  /**
   * One group per active category that has stories, in category order.
   * lead = first story (image); withImage = next 2 (small image); textOnly
   * = the rest (headline + time only).
   */
  protected readonly groups = computed<NpGroup[]>(() =>
    this.feed.categories()
      .map((category): NpGroup | null => {
        const own = this.feed.stories().filter((story) => story.categorySlug === category.slug);
        if (!own.length) {
          return null;
        }
        return {
          name: category.name,
          slug: category.slug,
          link: `/category/${category.name}`,
          lead: own[0] ?? null,
          withImage: own.slice(1, 3),
          textOnly: own.slice(3, 7)
        };
      })
      .filter((group): group is NpGroup => group !== null)
  );

  /** Right rail: most-read, text only. */
  protected readonly mostRead = computed(() =>
    [...this.feed.stories()].sort((a, b) => b.viewCount - a.viewCount).slice(0, 10)
  );

  protected readonly placeholder = '/assets/news-placeholder.svg';

  protected img(story: NpStory): string {
    return story.imageUrl || this.placeholder;
  }

  protected onImgError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img && !img.src.endsWith(this.placeholder)) {
      img.src = this.placeholder;
    }
  }

  ngOnInit(): void {
    this.feed.load();
  }
}
