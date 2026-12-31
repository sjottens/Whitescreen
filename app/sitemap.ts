// app/sitemap.ts - sitemap.xml for every indexable page (English-only site)

import { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/constants';
import { PAGE_UPDATED } from '@/lib/page-dates';

type Frequency = NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>;

const PAGES: Array<[path: string, changeFrequency: Frequency, priority: number]> = [
  ['/', 'weekly', 1],
  ['/tools', 'weekly', 0.9],
  ['/about', 'monthly', 0.7],
  ['/contact', 'monthly', 0.7],
  ['/privacy', 'yearly', 0.5],
  ['/cookies', 'yearly', 0.5],
  ['/terms', 'yearly', 0.5],
  ['/faq', 'monthly', 0.8],
  ['/monitor-test', 'weekly', 0.9],
  ['/monitor-buying-guide', 'monthly', 0.85],
  ['/how-to-test-a-monitor-before-returning', 'monthly', 0.85],
];

// Colour screens and screen tests
const SCREEN_TOOLS = [
  '/screen-test-report',
  '/white-screen',
  '/black-screen',
  '/color-screen',
  '/dead-pixel-test',
  '/dead-pixel-fixer',
  '/backlight-bleed-test',
  '/monitor-response-time-test',
  '/refresh-rate-test',
  '/iphone-screen-test',
  '/brightness-test',
  '/contrast-test',
  '/zoom-lighting',
];

const CALCULATORS = ['/tools/monitor-comparison', '/tools/pixel-density-calculator'];

const HARDWARE_TESTS = ['/mic-test', '/keyboard-test', '/webcam-test', '/click-speed-test', '/used-laptop-check'];

export default function sitemap(): MetadataRoute.Sitemap {
  // The hand-kept date of the last real content change, the same one the page
  // shows. Never the build date: Google ignores lastmod once it proves unreliable.
  const entry = (path: string, changeFrequency: Frequency, priority: number) => ({
    url: `${SITE_URL}${path}`,
    lastModified: PAGE_UPDATED[path],
    changeFrequency,
    priority,
  });

  return [
    ...PAGES.map(([path, frequency, priority]) => entry(path, frequency, priority)),
    ...SCREEN_TOOLS.map((path) => entry(path, 'weekly', 0.8)),
    ...CALCULATORS.map((path) => entry(path, 'monthly', 0.85)),
    ...HARDWARE_TESTS.map((path) => entry(path, 'monthly', 0.8)),
  ];
}
