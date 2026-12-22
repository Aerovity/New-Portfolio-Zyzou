/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
import type { Metadata, Viewport } from 'next'
import { Hanken_Grotesk, IM_Fell_Double_Pica } from 'next/font/google'
import type { ReactNode } from 'react'
import { home, share } from './site'
import './globals.css'

const fell = IM_Fell_Double_Pica({ weight: '400', style: ['normal', 'italic'], subsets: ['latin'], variable: '--fell', fallback: ['Georgia', 'serif'] })
const hanken = Hanken_Grotesk({ weight: ['400', '500', '700'], subsets: ['latin'], variable: '--hanken', fallback: ['system-ui', 'sans-serif'] })

const title = 'Abdelaziz Brahmi, AI engineer and founder in London'
const description = 'I paint with agents. Scroll through my work as ten famous paintings that repaint themselves in 3D, or read it all in the plain version.'

export const metadata: Metadata = {
  metadataBase: new URL(home),
  title: { default: title, template: '%s | Abdelaziz Brahmi' },
  description,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', locale: 'en_GB', siteName: 'Abdelaziz Brahmi', url: '/', title, description, images: [share] },
  twitter: { card: 'summary_large_image', title, description, images: [share] },
}

export const viewport: Viewport = { themeColor: '#0b0a0d', colorScheme: 'dark' }

export default function Layout({ children }: { children: ReactNode }) {
  // The engine and a small script on the home page add classes to <html>, which React must leave alone
  return (
    <html lang="en-GB" className={`${fell.variable} ${hanken.variable}`} suppressHydrationWarning>
      <body>
        <a className="skip" href="#main">Skip to the content</a>
        {children}
      </body>
    </html>
  )
}
