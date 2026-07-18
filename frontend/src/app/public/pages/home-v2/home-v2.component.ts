import { Component, OnInit, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AdSlotComponent } from '../../components/ad-slot/ad-slot.component';
import { BreakingNewsTickerComponent, NpTickerItem } from '../../components/breaking-news-ticker/breaking-news-ticker.component';
import { NewsCardComponent } from '../../components/news-card/news-card.component';
import { SectionHeaderComponent } from '../../components/section-header/section-header.component';
import { NpStory, PublicNewsService } from '../../services/public-news.service';

/** Boxed lead + two card lists — the main, high-visual-weight sections. */
interface NpMainSection {
  name: string;
  slug: string;
  link: string;
  lead: NpStory | null;
  left: NpStory[];
  right: NpStory[];
}

/** One column of the combined Interview/Literature/Feature/Tips block. */
interface NpQuadColumn {
  name: string;
  slug: string;
  link: string;
  lead: NpStory | null;
  items: NpStory[];
}

/** A borderless line-variant list section (secondary categories). */
interface NpListSection {
  name: string;
  slug: string;
  link: string;
  stories: NpStory[];
}

/** Main sections keep the boxed lead+grid pattern, in wireframe order. */
const MAIN_SLUGS = ['national', 'politics', 'international', 'sports', 'entertainment'];

/** Shown together as one four-column mini-grid (wireframe section 13-16). */
const QUAD_SLUGS = ['interview', 'literature', 'feature', 'tips-tutorial'];

/**
 * Public homepage, built to the client's wireframes. Sections now vary by
 * type instead of every category using the same lead+grid:
 *
 *  - hero            (wireframe items 1-19): four-column boxed grid
 *  - Most Read       : horizontal scroller of line-variant cards
 *  - main sections   (জাতীয়/রাজনীতি/আন্তর্জাতিক/খেলাধুলা/বিনোদন): boxed
 *                      lead + two card lists — the big-visual-weight blocks
 *  - quad block      (সাক্ষাৎকার/সাহিত্য/ফিচার/টিপস): one four-column mini
 *                      grid, a small card + caption-only items per column
 *  - list sections   (everything else): borderless line-variant lists in a
 *                      two/three-column layout
 *
 * The header/footer come from the app shell. Everything stacks on mobile.
 */
@Component({
  selector: 'app-home-v2',
  standalone: true,
  imports: [RouterLink, AdSlotComponent, BreakingNewsTickerComponent, NewsCardComponent, SectionHeaderComponent],
  templateUrl: './home-v2.component.html',
  styleUrl: './home-v2.component.css'
})
export class HomeV2Component implements OnInit {
  private readonly feed = inject(PublicNewsService);

  protected readonly loading = this.feed.loading;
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

  /** Boxed main sections, in MAIN_SLUGS order. */
  protected readonly mainSections = computed<NpMainSection[]>(() =>
    MAIN_SLUGS.map((slug): NpMainSection | null => {
      const category = this.feed.categories().find((item) => item.slug === slug);
      const own = category ? this.storiesOf(slug) : [];
      if (!category || !own.length) {
        return null;
      }
      return {
        name: category.name,
        slug,
        link: `/category/${category.name}`,
        lead: own[0] ?? null,
        left: own.slice(1, 5),
        right: own.slice(5, 9)
      };
    }).filter((section): section is NpMainSection => section !== null)
  );

  /** The four columns of the combined Interview/Literature/Feature/Tips block. */
  protected readonly quadColumns = computed<NpQuadColumn[]>(() =>
    QUAD_SLUGS.map((slug): NpQuadColumn | null => {
      const category = this.feed.categories().find((item) => item.slug === slug);
      const own = category ? this.storiesOf(slug) : [];
      if (!category || !own.length) {
        return null;
      }
      return {
        name: category.name,
        slug,
        link: `/category/${category.name}`,
        lead: own[0] ?? null,
        items: own.slice(1, 4)
      };
    }).filter((column): column is NpQuadColumn => column !== null)
  );

  /** Remaining categories as line-variant list sections, in category order. */
  protected readonly listSections = computed<NpListSection[]>(() =>
    this.feed.categories()
      .filter((category) => !MAIN_SLUGS.includes(category.slug) && !QUAD_SLUGS.includes(category.slug))
      .map((category): NpListSection | null => {
        const own = this.storiesOf(category.slug);
        if (!own.length) {
          return null;
        }
        return {
          name: category.name,
          slug: category.slug,
          link: `/category/${category.name}`,
          stories: own.slice(0, 6)
        };
      })
      .filter((section): section is NpListSection => section !== null)
  );

  private storiesOf(slug: string): NpStory[] {
    return this.feed.stories().filter((story) => story.categorySlug === slug);
  }

  ngOnInit(): void {
    this.feed.load();
  }
}
