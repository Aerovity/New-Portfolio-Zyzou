/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// Every word of this scene. `at` is when it shows, as progress through the scene from 0 to 1.

export const painting = {
  at: [.27, .385],
  title: 'The Night Watch',
  painter: 'Rembrandt',
  year: '1642',
  museum: 'Rijksmuseum, Amsterdam',
  scan: 'https://commons.wikimedia.org/wiki/File:The_Night_Watch_-_HD.jpg',
  still: '/art/06/still.jpg',
  ratio: 1.206,
  alt: 'The Night Watch by Rembrandt. A captain in black and a lieutenant in pale yellow lead a crowded company of armed citizens out of the dark.',
} as const

export const words = {
  first: { at: [.06, .26], line: 'Rembrandt painted a security club. I’m on the board of one.' },
  facts: {
    at: [.385, .64],
    list: [
      { name: 'Security Builders Club', line: 'Executive board member since May\u00a02026. We’ve run hackathons with SAP and Cursor, and I judge too.' },
      { name: 'London Systems Club', line: 'Chief marketing officer since December\u00a02025.' },
    ],
    mouse: 'Move the light.',
    touch: 'Touch to move the light.',
  },
} as const
