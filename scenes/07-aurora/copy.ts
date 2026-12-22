/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// Every word of this scene. `at` is when it shows, as progress through the scene from 0 to 1.

export const painting = {
  at: [.27, .385],
  title: 'Aurora Borealis',
  painter: 'Frederic Edwin Church',
  year: '1865',
  museum: 'Smithsonian American Art Museum, Washington, DC',
  scan: 'https://commons.wikimedia.org/wiki/File:Frederic_Edwin_Church_-_Aurora_Borealis_-_Google_Art_Project.jpg',
  still: '/art/07/still.jpg',
  ratio: 1.486,
  alt: 'Aurora Borealis by Frederic Edwin Church. Red and green northern lights arch over a dark mountain and a small ship held fast in the ice.',
} as const

export const words = {
  first: { at: [.06, .26], line: 'Nordlys is Norwegian for northern lights.' },
  facts: {
    at: [.385, .64],
    title: 'Nordlys Labs',
    role: 'Founding head of operations, November\u00a02025 to June\u00a02026.',
    made: 'We built a router that sends each question to the AI model that answers it best.',
    address: 'nordlyslabs.com', // no link for now: on 22 December 2026 the address showed visitors a security warning
  },
} as const
