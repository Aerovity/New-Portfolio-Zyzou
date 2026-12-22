/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// Every word of this scene. `at` is when it shows, as progress through the scene from 0 to 1.

export const painting = {
  at: [.27, .385],
  title: 'The School of Athens',
  painter: 'Raphael',
  year: '1509 to 1511',
  museum: 'Vatican Museums, Vatican City',
  scan: 'https://commons.wikimedia.org/wiki/File:The_School_of_Athens_by_Raffaello_Sanzio_da_Urbino.jpg',
  still: '/art/02/still.jpg',
  ratio: 1.434,
  alt: 'The School of Athens by Raphael. Some fifty philosophers talk, write and argue on the steps of a vast hall of arches, open to the sky.',
} as const

export const words = {
  first: { at: [.06, .26], line: 'Raphael filled a room with experts who disagree. I do the same with AI agents.' },
  facts: {
    at: [.385, .64],
    line: 'AI engineer and founder in London.',
    study: 'BSc in Artificial Intelligence and Computer Science at Royal Holloway, University of London.',
  },
} as const
