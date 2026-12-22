/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
import type { Metadata } from 'next'
import { Gold } from '@/components/Words'

export const metadata: Metadata = {
  title: 'This wall is empty',
  description: 'The page you’re after has moved, or was never painted.',
  alternates: { canonical: null },
}

export default function NotFound() {
  return (
    <main id="main" className="bare">
      <div>
        <h1>This wall is{'\u00a0'}empty.</h1>
        <p className="say"><Gold>The page you’re after has moved, or was never p*ai*nted.</Gold></p>
        <ul>
          <li><a href="/">Back to the paintings</a></li>
          <li><a href="/catalogue">Read the plain version</a></li>
        </ul>
      </div>
    </main>
  )
}
