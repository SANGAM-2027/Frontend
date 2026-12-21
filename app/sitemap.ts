import { MetadataRoute } from 'next'
import { SITE_URL } from '@/components/brand'

export default function sitemap(): MetadataRoute.Sitemap {
  // TODO(confirm): placeholder domain until the real Sangam domain is live.
  const baseUrl = SITE_URL;
  const routes: { path: string; changeFrequency: 'daily' | 'weekly' | 'monthly'; priority: number }[] = [
    { path: '', changeFrequency: 'daily', priority: 1 },
    { path: '/about', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/events', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/register', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/gallery', changeFrequency: 'monthly', priority: 0.6 },
    { path: '/team', changeFrequency: 'weekly', priority: 0.7 },
    { path: '/contact', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/screen-reader', changeFrequency: 'monthly', priority: 0.4 },
  ];
  return routes.map(({ path, changeFrequency, priority }) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency,
    priority,
  }));
}
