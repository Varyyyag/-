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
        src: '/A5FDC5A8-C9A8-48F3-9E8F-C50883E84C80.jpeg',
        sizes: '512x512',
        type: 'image/jpeg',
        purpose: 'any',
      },
    ],
  };
}
