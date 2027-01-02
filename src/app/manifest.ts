import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Имперский блок',
    short_name: 'Имперский блок',
    description: 'Имперский блок',
    start_url: '/hq',
    display: 'standalone',
    background_color: '#121316',
    theme_color: '#181A1F',
    orientation: 'portrait',
    icons: [
      {
        src: '/icon.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/apple-icon.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
