import { MetadataRoute } from 'next'
import { SITE_URL } from '@/components/brand'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: '/private/',
    },
    // TODO(confirm): placeholder domain until the real Sangam domain is live.
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
