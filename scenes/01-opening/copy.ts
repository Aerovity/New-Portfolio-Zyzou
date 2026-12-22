/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// Every word of the opening. `at` is when it shows, as progress through the scene from 0 to 1. Letters between *stars* are gold.

export const painting = {
  at: [.18, .44],
  title: 'The Starry Night',
  painter: 'Vincent van Gogh',
  year: '1889',
  museum: 'The Museum of Modern Art, New York',
  scan: 'https://commons.wikimedia.org/wiki/File:Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg',
  still: '/art/01/still.jpg',
  ratio: 1.263,
  alt: 'The Starry Night by Vincent van Gogh. A blue night sky turns in great swirls above a sleeping village and a tall dark cypress.',
} as const

export const words = {
  name: {
    at: [0, .07], // gone before the painted name falls through them
    title: 'Abdelaziz Brahmi',
    line: 'I p*ai*nt with agents.',
    mouse: 'Move to stir the sky. Scroll to fly into it.',
    touch: 'Touch the sky to stir it. Scroll to fly into it.',
  },
  // # is the number of strokes, kept in its own element so the engine can write the real one on a phone
  strokes: { at: [.22, .42], line: 'This whole night is made of # brushstrokes. The same ones will paint everything you see next.', count: '32,768' },
} as const
