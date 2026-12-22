/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// Every word of this scene. `at` is when it shows, as progress through the scene from 0 to 1.

export const painting = {
  at: [.27, .385],
  title: 'The Cowboy',
  painter: 'Frederic Remington',
  year: '1902',
  museum: 'Amon Carter Museum of American Art, Fort Worth',
  scan: 'https://commons.wikimedia.org/wiki/File:The_Cowboy%2C_1902%2C_by_Frederic_S._Remington.jpg',
  still: '/art/05/still.jpg',
  ratio: .673,
  alt: 'The Cowboy by Frederic Remington. A rider on a brown horse comes down a steep, dusty slope at full speed.',
} as const

export const words = {
  first: { at: [.06, .26], line: 'It’s downhill from here, so I’ll be quick.' },
  facts: {
    at: [.385, .62],
    list: [
      { name: 'Royal Holloway', line: 'Research assistant in AI security.' },
      { name: 'MetaSahra', line: 'AI and software engineer, until December\u00a02025.' },
      { name: 'AeroPlanar', line: 'AI for architects and engineers.' },
      { name: 'PyTorch', line: 'Contributor, October\u00a02025 to April\u00a02026.' },
    ],
  },
} as const
