import { MetadataRoute } from 'next'
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ChatCart – AI Classifieds Uganda',
    short_name: 'ChatCart',
    description: 'Buy & sell direct. AI-powered classifieds. Uganda.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0b1b1a',
    theme_color: '#0b1b1a',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
