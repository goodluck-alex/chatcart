import { MetadataRoute } from 'next'
export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://chatcart.com'
  const cats = ['vehicles','property','mobile-phones','electronics','fashion','jobs'];
  return [
    { url: base, lastModified: new Date(), changeFrequency: 'hourly', priority: 1 },
    { url: `${base}/search`, changeFrequency: 'hourly', priority: 0.8 },
    ...cats.map(c=>({ url: `${base}/search?category=${c}`, lastModified: new Date(), changeFrequency: 'hourly' as const, priority: 0.7 })),
    // listings sitemap would be split: /sitemap-listings-1.xml etc.
    { url: `${base}/store/goodlex-electronics`, priority: 0.6 },
  ]
}
