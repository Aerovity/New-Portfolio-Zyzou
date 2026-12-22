/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
import type { MetadataRoute } from 'next'
import { rooms } from './scenes'
import { home } from './site'

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: home, priority: 1, images: rooms.map(r => home + r.painting.still) }, { url: `${home}/catalogue`, priority: .8 }]
}
