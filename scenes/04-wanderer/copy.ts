/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// Every word of this scene. `at` is when it shows, as progress through the scene from 0 to 1.

export const painting = {
  at: [.3, .385],
  title: 'Wanderer above the Sea of Fog',
  painter: 'Caspar David Friedrich',
  year: 'about 1818',
  museum: 'Hamburger Kunsthalle, Hamburg',
  scan: 'https://commons.wikimedia.org/wiki/File:Caspar_David_Friedrich_-_Wanderer_above_the_Sea_of_Fog.jpeg',
  still: '/art/04/still.jpg',
  ratio: .78,
  alt: 'Wanderer above the Sea of Fog by Caspar David Friedrich. A man in a dark green coat stands on a rock with his back to us, looking over mountains that rise out of the fog.',
} as const

export const words = {
  // this scene starts while the gallery wall is still leaving, until about .22, so its first line comes later than in the others. It stays while the label shows
  first: { at: [.17, .37], line: 'Someone has to go first.' },
  facts: {
    at: [.385, .66],
    title: 'Thrad',
    role: 'I’m a forward deployed AI engineer here, since December\u00a02025.',
    made: 'I built Needle, an AI agent that works as an account manager.',
  },
} as const
