/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// Every word of this scene. `at` is when it shows, as progress through the scene from 0 to 1.

export const painting = {
  at: [.2, .34],
  title: 'Laugh Kills Lonesome',
  painter: 'Charles M. Russell',
  year: '1925',
  museum: 'Montana Historical Society, Helena',
  scan: 'https://commons.wikimedia.org/wiki/File:LaughKillsLonesome.jpg',
  still: '/art/10/still.jpg',
  ratio: 1.683,
  alt: 'Laugh Kills Lonesome by Charles M. Russell. Cowboys sit around a campfire on the plains at night, telling stories under the stars.',
} as const

export const words = {
  // the last scene: these stay until the end of the page
  // Not before the camera has left the fire and leans back to the stars
  first: { at: [.72, 1], line: 'Pull up a saddle.' },
  facts: {
    at: [.78, 1],
    linkedin: 'Write to me on LinkedIn',
    github: 'Read my code on GitHub',
    credit: 'All ten paintings are in the public domain. Their credits, and all of this as text, are in',
    plain: 'the plain version',
  },
} as const
