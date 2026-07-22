import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { map, Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { News, PageResponse } from '../../admin/services/news.service';
import { NpCategoryKey } from '../components/category-badge/category-badge.component';
import { createExcerpt, stripHtml } from '../../shared/news-format.util';

const NEWS_URL = `${environment.apiBaseUrl}/api/public/news`;
const CATEGORIES_URL = `${environment.apiBaseUrl}/api/public/categories/active`;
const BREAKING_URL = `${environment.apiBaseUrl}/api/public/breaking-news/active`;

/** How many published stories the homepage pulls in one go. Must cover a
 * hero (19) plus up to 9 stories for each of the ~20 category sections. */
const HOME_FEED_SIZE = 200;

export interface NpCategory {
  id: number;
  name: string;
  slug: string;
}

/** A published story, flattened to exactly what the public cards render. */
export interface NpStory {
  id: number;
  title: string;
  excerpt: string;
  slug: string;
  href: string;
  categoryName: string;
  categorySlug: string;
  categoryKey: NpCategoryKey | '';
  categoryLink: string;
  imageUrl: string;
  imageAlt: string;
  author: string;
  authorLink: string | null;
  publishDate: string;
  readTime: number | null;
  viewCount: number;
  featured: boolean;
  breaking: boolean;
}

/** Category slugs that carry a family colour (see np-colors.css). */
const BADGE_KEYS: readonly NpCategoryKey[] = [
  'national',
  'politics',
  'international',
  'capital',
  'sports',
  'campus-politics',
  'entertainment',
  'literature',
  'economy',
  'job-news',
  'agriculture-environment',
  'religion',
  'technology',
  'education',
  'law-court',
  'crimes',
  'opinion',
  'interview',
  'feature',
  'tips-tutorial'
];

/**
 * Read-only feed for the public site, backed by the anonymous
 * /api/public/* endpoints (no auth, no admin service coupling).
 *
 * Stories carry their category *slug*, resolved through the category list
 * rather than matched on the Bengali name: the same name can be stored in
 * different Unicode forms (য় as U+09DF vs U+09AF+U+09BC), so string
 * comparison on the display name is not reliable.
 */
@Injectable({ providedIn: 'root' })
export class PublicNewsService {
  private readonly http = inject(HttpClient);

  private readonly storiesSignal = signal<NpStory[]>([]);
  private readonly categoriesSignal = signal<NpCategory[]>([]);
  private readonly breakingSignal = signal<string[]>([]);
  private readonly loadingSignal = signal(true);

  readonly stories = this.storiesSignal.asReadonly();
  readonly categories = this.categoriesSignal.asReadonly();
  readonly breaking = this.breakingSignal.asReadonly();
  readonly loading = this.loadingSignal.asReadonly();

  private loaded = false;

  /** Loads categories first, then the feed (stories need the slug map). */
  load(): void {
    if (this.loaded) {
      return;
    }
    this.loaded = true;

    this.http.get<NpCategory[]>(CATEGORIES_URL).subscribe({
      next: (categories) => {
        this.categoriesSignal.set(categories ?? []);
        this.loadStories();
      },
      error: () => {
        this.categoriesSignal.set([]);
        this.loadStories();
      }
    });

    this.http.get<{ text: string }[]>(BREAKING_URL).subscribe({
      next: (items) => this.breakingSignal.set((items ?? []).map((item) => item.text).filter(Boolean)),
      error: () => this.breakingSignal.set([])
    });
  }

  /**
   * Records an anonymous read (fire-and-forget). The backend debounces per
   * client IP + article for an hour, so calling it on every load is safe.
   */
  recordView(id: number): void {
    this.http.post(`${NEWS_URL}/${id}/view`, {}).subscribe({ error: () => undefined });
  }

  /**
   * Full-text search against the public feed, mapped through the same
   * story shape as the rest of the site (categories must already be
   * loaded -- call load() first, as every np-* page does on init).
   */
  search(query: string, page = 0, size = 30): Observable<NpStory[]> {
    const params = `q=${encodeURIComponent(query)}&page=${page}&size=${size}`;
    return this.http.get<PageResponse<News>>(`${NEWS_URL}/search?${params}`).pipe(
      map((response) => (response.content ?? []).map((row) => this.toStory(row)))
    );
  }

  private loadStories(): void {
    this.http.get<unknown>(`${NEWS_URL}?page=0&size=${HOME_FEED_SIZE}`).subscribe({
      next: (response) => {
        const rows = this.toRows(response);
        this.storiesSignal.set(rows.map((row) => this.toStory(row)).sort((a, b) => this.time(b) - this.time(a)));
        this.loadingSignal.set(false);
      },
      error: () => {
        this.storiesSignal.set([]);
        this.loadingSignal.set(false);
      }
    });
  }

  /** The endpoint returns a bare array or a Spring Page depending on params. */
  private toRows(response: unknown): News[] {
    if (Array.isArray(response)) {
      return response as News[];
    }
    const page = response as { content?: News[] } | null;
    return page?.content ?? [];
  }

  private toStory(news: News): NpStory {
    const slug = news.slug || `news-${news.id}`;
    const category = this.categoriesSignal().find((item) => item.name === news.category);
    const categorySlug = category?.slug ?? '';

    return {
      id: news.id,
      title: news.title,
      excerpt: createExcerpt(news.subtitle || news.content || '', 150),
      slug,
      href: `/news/${slug}`,
      categoryName: news.category || '',
      categorySlug,
      categoryKey: this.toBadgeKey(categorySlug),
      categoryLink: categorySlug ? `/category/${encodeURIComponent(news.category)}` : '',
      imageUrl: news.imageUrl || '',
      imageAlt: news.imageAlt || news.title,
      author: news.authorDisplayName || news.reporterName || 'কিশোরগঞ্জ সময়',
      // Links to the public journalist profile only when the story has a
      // real author account; generic reporter bylines stay plain text.
      authorLink: news.authorUsername ? `/journalist/${encodeURIComponent(news.authorUsername)}` : null,
      publishDate: news.publishDate || news.createdAt || '',
      readTime: this.toReadTime(news),
      viewCount: news.viewCount ?? 0,
      featured: !!news.featured,
      breaking: !!news.breaking
    };
  }

  private toBadgeKey(slug: string): NpCategoryKey | '' {
    return BADGE_KEYS.includes(slug as NpCategoryKey) ? (slug as NpCategoryKey) : '';
  }

  /** Byline renders the unit itself, so this returns minutes as a number. */
  private toReadTime(news: News): number | null {
    const text = stripHtml(news.content || news.subtitle || news.title);
    const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
    return words ? Math.max(1, Math.ceil(words / 200)) : null;
  }

  private time(story: NpStory): number {
    const parsed = Date.parse(story.publishDate.replace(' ', 'T'));
    return Number.isNaN(parsed) ? 0 : parsed;
  }
}
