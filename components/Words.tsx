/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
import type { ReactNode } from 'react'
import { rooms } from '@/app/scenes'

/** Ties the last two words together, so no word is ever left alone on a last line. */
export const tie = (text: string) => text.replace(/ (\S+)$/, '\u00a0$1')

/** Sets the letters between *stars* in gold italic. Screen readers get the whole word instead of its pieces. */
export function Gold({ children }: { children: string }) {
  const bits = tie(children).split('*')
  return <>
    <span className="sr">{bits.join('')}</span>
    <span aria-hidden="true">{bits.map((b, i) => i % 2 ? <i className="ai" key={i}>{b}</i> : b)}</span>
  </>
}

/** A link that leaves the site. It opens beside the exhibition, so nobody loses their place in it. */
export function Out({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener">{children}<span className="sr"> (opens in a new tab)</span></a>
}

/** The small wall label next to a picture. */
export function Label({ title, by, place }: { title: string; by: string; place: string }) {
  return <p className="wall"><b>{title}</b><span>{by}</span><span>{place}</span></p>
}

/** Every painting of the exhibition, with a link to its scan. */
export function Credits() {
  return <>
    <ul>{rooms.map(({ painting: p }) => <li key={p.title}><Out href={p.scan}>{p.title}</Out>, {p.painter}, {p.year}, {tie(p.museum)}</li>)}</ul>
    <p>All ten paintings are in the public domain. The scans come from Wikimedia{'\u00a0'}Commons.</p>
  </>
}
