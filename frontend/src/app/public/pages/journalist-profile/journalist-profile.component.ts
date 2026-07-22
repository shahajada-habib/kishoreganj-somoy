import { Component, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';

import { environment } from '../../../../environments/environment';
import { News, PageResponse } from '../../../admin/services/news.service';
import { createExcerpt, formatNewsDate } from '../../../shared/news-format.util';
import { NewsCardComponent } from '../../components/news-card/news-card.component';
import { NpCategoryKey } from '../../components/category-badge/category-badge.component';
import { PublicNewsService } from '../../services/public-news.service';

type Journalist = {
  username: string;
  displayName: string;
  designation: string;
  bio: string;
  profileImageUrl: string;
  facebookUrl: string;
  twitterUrl: string;
  emailPublic: string;
};

/** An authored article, shaped for np-news-card (line variant). */
type AuthoredCard = {
  id: number;
  title: string;
  href: string;
  imageUrl: string;
  imageAlt: string;
  excerpt: string;
  categoryLabel: string;
  categoryKey: NpCategoryKey | '';
  categoryLink: string;
  date: string;
};

const BADGE_KEYS: readonly NpCategoryKey[] = [
  'national', 'politics', 'international', 'capital', 'sports', 'campus-politics',
  'entertainment', 'literature', 'economy', 'job-news', 'agriculture-environment',
  'religion', 'technology', 'education', 'law-court', 'crimes', 'opinion',
  'interview', 'feature', 'tips-tutorial'
];

@Component({
  selector: 'app-journalist-profile',
  standalone: true,
  imports: [NewsCardComponent],
  templateUrl: './journalist-profile.component.html',
  styleUrl: './journalist-profile.component.css'
})
export class JournalistProfileComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly http = inject(HttpClient);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly feed = inject(PublicNewsService);

  protected readonly profile = signal<Journalist | null>(null);
  protected readonly articles = signal<News[]>([]);
  protected readonly notFound = signal(false);
  protected readonly profileImageFailed = signal(false);
  protected page = 0;
  protected last = true;
  private readonly username = this.route.snapshot.paramMap.get('username') || '';
  private readonly apiBaseUrl =
    environment.apiBaseUrl ||
    (typeof process !== 'undefined' ? process.env['API_ORIGIN'] || 'http://localhost:8080' : '');

  /** Authored articles mapped to what np-news-card (line variant) renders. */
  protected readonly authoredCards = computed<AuthoredCard[]>(() =>
    this.articles().map((article) => {
      const slug = article.slug || `news-${article.id}`;
      const category = this.feed.categories().find((item) => item.name === article.category);
      const categorySlug = category?.slug ?? '';
      return {
        id: article.id,
        title: article.title,
        href: `/news/${slug}`,
        imageUrl: article.imageUrl || '',
        imageAlt: article.imageAlt || article.title,
        excerpt: createExcerpt(article.subtitle || article.content || '', 140),
        categoryLabel: article.category || '',
        categoryKey: BADGE_KEYS.includes(categorySlug as NpCategoryKey) ? (categorySlug as NpCategoryKey) : '',
        categoryLink: categorySlug ? `/category/${encodeURIComponent(article.category)}` : '',
        date: formatNewsDate(article.publishDate || article.scheduledAt || article.createdAt, 'bn') || article.createdAt || ''
      };
    })
  );

  constructor() {
    this.feed.load();
    this.loadProfile();
    this.loadArticles(0);
  }

  protected displayName(): string {
    const profile = this.profile();
    return profile?.displayName || profile?.username || '';
  }

  protected initials(): string {
    return this.displayName().trim().slice(0, 1) || 'আ';
  }

  protected hasProfileImage(journalist: Journalist): boolean {
    return !!journalist.profileImageUrl && !this.profileImageFailed();
  }

  protected markProfileImageFailed(): void {
    this.profileImageFailed.set(true);
  }

  protected loadArticles(page: number): void {
    this.http.get<PageResponse<News>>(`${this.apiBaseUrl}/api/public/journalists/${encodeURIComponent(this.username)}/articles?page=${page}&size=10`).subscribe({
      next: (response) => {
        this.page = response.page;
        this.last = response.last;
        this.articles.set(response.content);
      },
      error: () => this.articles.set([])
    });
  }

  private loadProfile(): void {
    this.http.get<Journalist>(`${this.apiBaseUrl}/api/public/journalists/${encodeURIComponent(this.username)}`).subscribe({
      next: (profile) => {
        this.profileImageFailed.set(false);
        this.profile.set(profile);
        const name = profile.displayName || profile.username;
        this.title.setTitle(`${name} - কিশোরগঞ্জ সময়`);
        this.meta.updateTag({ name: 'description', content: (profile.bio || name).slice(0, 160) });
        if (profile.profileImageUrl) {
          this.meta.updateTag({ property: 'og:image', content: profile.profileImageUrl });
        }
      },
      error: () => {
        this.notFound.set(true);
        this.title.setTitle('সাংবাদিক পাওয়া যায়নি - কিশোরগঞ্জ সময়');
      }
    });
  }
}
