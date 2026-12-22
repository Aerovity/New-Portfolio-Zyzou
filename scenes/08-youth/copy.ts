/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// Every word of this scene. `at` is when it shows, as progress through the scene from 0 to 1.

export const painting = {
  at: [.27, .385],
  title: 'The Voyage of Life: Youth',
  painter: 'Thomas Cole',
  year: '1842',
  museum: 'National Gallery of Art, Washington, DC',
  scan: 'https://commons.wikimedia.org/wiki/File:Thomas_Cole_-_The_Voyage_of_Life_Youth%2C_1842_(National_Gallery_of_Art).jpg',
  still: '/art/08/still.jpg',
  ratio: 1.459,
  alt: 'The Voyage of Life: Youth by Thomas Cole. A young man steers a golden boat down a green river towards a white castle in the sky, while an angel watches from the bank.',
} as const

export const words = {
  first: { at: [.06, .26], line: 'He’s steering for a castle in the sky. I know the feeling.' },
  // The stops light up one after the other as the boat passes them, from `from` on, one every `step`
  facts: {
    at: [.385, .66],
    from: .39,
    step: .022,
    title: 'The river so far',
    stops: [
      { name: 'Royal Holloway', when: 'Degree, then research' },
      { name: 'MetaSahra', when: 'Until December\u00a02025' },
      { name: 'PyTorch', when: 'October\u00a02025' },
      { name: 'Nordlys Labs', when: 'November\u00a02025' },
      { name: 'Thrad', when: 'December\u00a02025' },
      { name: 'Security Builders Club', when: 'May\u00a02026' },
      { name: 'Vitruvius 1.0', when: '22\u00a0December\u00a02026' },
    ],
  },
} as const
