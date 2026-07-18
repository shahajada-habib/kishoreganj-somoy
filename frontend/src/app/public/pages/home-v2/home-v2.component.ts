import { Component, OnInit, computed, inject } from '@angular/core';

import { AdSlotComponent } from '../../components/ad-slot/ad-slot.component';
import { BreakingNewsTickerComponent, NpTickerItem } from '../../components/breaking-news-ticker/breaking-news-ticker.component';
import { NewsCardComponent } from '../../components/news-card/news-card.component';
import { SectionHeaderComponent } from '../../components/section-header/section-header.component';
import { SiteFooterComponent } from '../../components/site-footer/site-footer.component';
import { SiteHeaderComponent } from '../../components/site-header/site-header.component';
import { NpStory, PublicNewsService } from '../../services/public-news.service';

/** A category block: heading plus the stories the wireframe lays out. */
interface NpCategorySection {
  name: string;
  link: string;
  lead: NpStory | null;
  left: NpStory[];
  right: NpStory[];
}

/** Categories shown on the homepage, in wireframe order. */
const HOME_SECTION_SLUGS = ['national', 'politics', 'international', 'sports', 'entertainment'];

/**
 * Public homepage, built to the client's Design_PC_View / Design_Mobile_View
 * wireframes (Home Page, pages 1-2).
 *
 * Hero follows the wireframe's four-column grid: a lead story spanning two
 * columns with a short summary (1), two medium cards (2-3), a six-card grid
 * (4-9) with a caption-only list beside it (10-15), and a two-column row of
 * caption+photo cards (16-19). Everything stacks on mobile.
 */
@Component({
  selector: 'app-home-v2',
  standalone: true,
  imports: [
    AdSlotComponent,
    BreakingNewsTickerComponent,
    NewsCardComponent,
    SectionHeaderComponent,
    SiteFooterComponent,
    SiteHeaderComponent
  ],
  // Opt into the design-system page surface: the global <body> still uses
  // the legacy --color-* background, which does not react to data-theme.
  host: { class: 'np-app-surface' },
  templateUrl: './home-v2.component.html',
  styleUrl: './home-v2.component.css'
})
export class HomeV2Component implements OnInit {
  private readonly feed = inject(PublicNewsService);

  protected readonly loading = this.feed.loading;
  protected readonly categories = this.feed.categories;
  protected readonly skeletonCards = Array.from({ length: 6 });

  /** Hero consumes the newest stories; index ranges mirror the wireframe. */
  private readonly heroPool = computed(() => this.feed.stories().slice(0, 19));

  protected readonly lead = computed<NpStory | null>(() => this.heroPool()[0] ?? null);
  protected readonly heroMedium = computed(() => this.heroPool().slice(1, 3));
  protected readonly heroGrid = computed(() => this.heroPool().slice(3, 9));
  protected readonly heroCaptions = computed(() => this.heroPool().slice(9, 15));
  protected readonly heroRows = computed(() => this.heroPool().slice(15, 19));

  protected readonly mostRead = computed(() =>
    [...this.feed.stories()].sort((a, b) => b.viewCount - a.viewCount).slice(0, 8)
  );

  protected readonly ticker = computed<NpTickerItem[]>(() => {
    const items = this.feed.breaking().map((label) => ({ label }));
    return items.length ? items : [{ label: 'এই মুহূর্তে কোনো ব্রেকিং সংবাদ নেই' }];
  });

  protected readonly sections = computed<NpCategorySection[]>(() => {
    const categories = this.feed.categories();
    const stories = this.feed.stories();

    return HOME_SECTION_SLUGS.map((slug): NpCategorySection | null => {
      const category = categories.find((item) => item.slug === slug);
      if (!category) {
        return null;
      }

      const own = stories.filter((story) => story.categorySlug === slug);
      if (!own.length) {
        return null;
      }

      return {
        name: category.name,
        link: `/category/${category.name}`,
        lead: own[0] ?? null,
        left: own.slice(1, 5),
        right: own.slice(5, 9)
      };
    }).filter((section): section is NpCategorySection => section !== null);
  });

  ngOnInit(): void {
    this.feed.load();
  }
}
