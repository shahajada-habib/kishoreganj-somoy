import { Component } from '@angular/core';

import { BreakingNewsTickerComponent, NpTickerItem } from '../../components/breaking-news-ticker/breaking-news-ticker.component';
import { BylineComponent } from '../../components/byline/byline.component';
import { CategoryBadgeComponent, NpCategoryKey } from '../../components/category-badge/category-badge.component';
import { NewsCardComponent } from '../../components/news-card/news-card.component';
import { SectionHeaderComponent } from '../../components/section-header/section-header.component';
import { ThemeToggleComponent } from '../../components/theme-toggle/theme-toggle.component';

interface DemoCard {
  title: string;
  category: string;
  categoryKey: NpCategoryKey;
  author: string;
  date: string;
  excerpt: string;
  readTime: number;
  color: string;
}

/**
 * Design-system preview page (route: /style-guide). Renders every
 * foundation token and component so they can be reviewed visually,
 * including the dark-mode toggle. Preview-only; no existing page changes.
 */
@Component({
  selector: 'app-style-guide',
  standalone: true,
  imports: [
    ThemeToggleComponent,
    CategoryBadgeComponent,
    BylineComponent,
    NewsCardComponent,
    BreakingNewsTickerComponent,
    SectionHeaderComponent
  ],
  templateUrl: './style-guide.component.html',
  styleUrl: './style-guide.component.css'
})
export class StyleGuideComponent {
  protected readonly categories: { label: string; key: NpCategoryKey }[] = [
    { label: 'জাতীয়', key: 'national' },
    { label: 'রাজনীতি', key: 'politics' },
    { label: 'আন্তর্জাতিক', key: 'international' },
    { label: 'খেলাধুলা', key: 'sports' },
    { label: 'বিনোদন', key: 'entertainment' },
    { label: 'অর্থনীতি', key: 'economy' },
    { label: 'প্রযুক্তি', key: 'technology' },
    { label: 'মতামত', key: 'opinion' }
  ];

  protected readonly brandSwatches = [
    { name: 'brand', varName: '--np-brand' },
    { name: 'brand-dark', varName: '--np-brand-dark' },
    { name: 'accent', varName: '--np-accent' },
    { name: 'accent-dark', varName: '--np-accent-dark' },
    { name: 'bg-primary', varName: '--np-bg-primary' },
    { name: 'bg-elevated', varName: '--np-bg-elevated' },
    { name: 'bg-subtle', varName: '--np-bg-subtle' },
    { name: 'border', varName: '--np-border' }
  ];

  protected readonly semanticSwatches = [
    { name: 'danger', varName: '--np-danger' },
    { name: 'success', varName: '--np-success' },
    { name: 'warning', varName: '--np-warning' },
    { name: 'info', varName: '--np-info' }
  ];

  protected readonly cards: DemoCard[] = [
    {
      title: 'কিশোরগঞ্জে নতুন সেতু উদ্বোধন, যোগাযোগে নতুন দিগন্ত',
      category: 'জাতীয়', categoryKey: 'national', author: 'রফিকুল ইসলাম',
      date: '2026-07-14', readTime: 4, color: '8b1e3f',
      excerpt: 'দীর্ঘ প্রতীক্ষার পর অবশেষে চালু হলো নতুন সেতুটি, যা অঞ্চলটির অর্থনীতিতে গুরুত্বপূর্ণ ভূমিকা রাখবে বলে আশা করা হচ্ছে।'
    },
    {
      title: 'হাওরে বোরো ধানের বাম্পার ফলন, খুশি কৃষকরা',
      category: 'অর্থনীতি', categoryKey: 'economy', author: 'সালমা আক্তার',
      date: '2026-07-13', readTime: 3, color: '0f6b6b',
      excerpt: 'এবারের মৌসুমে অনুকূল আবহাওয়ায় হাওর অঞ্চলে ধানের উৎপাদন লক্ষ্যমাত্রা ছাড়িয়ে গেছে।'
    },
    {
      title: 'স্থানীয় ফুটবল টুর্নামেন্টের ফাইনাল আগামীকাল',
      category: 'খেলাধুলা', categoryKey: 'sports', author: 'তানভীর আহমেদ',
      date: '2026-07-12', readTime: 2, color: '9a5b00',
      excerpt: 'জেলা ক্রীড়া সংস্থার আয়োজনে টুর্নামেন্টের উত্তেজনাপূর্ণ ফাইনাল অনুষ্ঠিত হবে জেলা স্টেডিয়ামে।'
    }
  ];

  protected readonly tickerItems: NpTickerItem[] = [
    { label: 'কিশোরগঞ্জে বিদ্যুৎ সংযোগ শতভাগ সম্পন্ন' },
    { label: 'আগামীকাল থেকে টানা তিন দিন বৃষ্টির পূর্বাভাস' },
    { label: 'জেলা প্রশাসনের নতুন উন্নয়ন প্রকল্প ঘোষণা' },
    { label: 'স্থানীয় হাসপাতালে নতুন আইসিইউ ইউনিট চালু' }
  ];

  protected placeholder(hex: string): string {
    return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='180'%3E%3Crect width='320' height='180' fill='%23${hex}'/%3E%3Ctext x='160' y='100' font-size='22' fill='%23ffffff' text-anchor='middle' font-family='sans-serif'%3E%E0%A6%9B%E0%A6%AC%E0%A6%BF%3C/text%3E%3C/svg%3E`;
  }
}
