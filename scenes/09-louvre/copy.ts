/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// Every word of this scene. `at` is when it shows, as progress through the scene from 0 to 1.

export const painting = {
  at: [.27, .385],
  title: 'Gallery of the Louvre',
  painter: 'Samuel F. B. Morse',
  year: '1831 to 1833',
  museum: 'Terra Foundation for American Art, Chicago',
  scan: 'https://commons.wikimedia.org/wiki/File:Gallery_of_the_Louvre_1831-33_Samuel_Morse.jpg',
  still: '/art/09/still.jpg',
  ratio: 1.461,
  alt: 'Gallery of the Louvre by Samuel F. B. Morse. A tall red room hung with old masters from floor to ceiling, where a few people sit copying them.',
} as const

export const words = {
  first: { at: [.06, .26], line: 'Samuel Morse painted this room years before Morse code. Everyone needs a side project.' },
  // `pin` is the spot on the frame under each picture, for its name plate: across, up, and its distance. The numbers come from art/09/pins.json
  facts: {
    at: [.385, .64],
    title: 'Everything else, hung properly.',
    list: [
      { name: 'ArticSense', line: 'Finds polar animals in pictures and names the species.', pin: '-0.167,0.494,8.77' },
      { name: 'CV-Vision', line: 'A browser extension that helps you write a better CV.', pin: '0.535,0.030,8.77' },
      { name: 'LabelFlow', line: 'Labels pictures by itself, so other AI can learn from them.', pin: '0.533,0.327,8.77' },
      { name: 'Tentacle3D', line: 'Makes 3D models with AI, to try ideas quickly.', pin: '-0.559,-0.307,8.77' },
      { name: 'BobeFlorian', line: 'A French illustrator’s site, print shop and subscriptions.', pin: '-0.166,0.165,8.77' },
      { name: 'AeroPlanar', line: 'An AI app that does routine work for architects and engineers.', pin: '0.534,-0.309,8.77' },
    ],
  },
} as const
