/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
import type { MetadataRoute } from 'next'
import { home } from './site'

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${home}/sitemap.xml` }
}
