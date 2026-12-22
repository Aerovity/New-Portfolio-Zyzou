/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// Every word of the Vitruvius scene. `at` is when it shows, as progress through the scene from 0 to 1.

export const painting = {
  at: [.46, .54],
  title: 'The Tower of Babel',
  painter: 'Pieter Bruegel the Elder',
  year: '1563',
  museum: 'Kunsthistorisches Museum, Vienna',
  scan: 'https://commons.wikimedia.org/wiki/File:Pieter_Bruegel_the_Elder_-_The_Tower_of_Babel_(Vienna)_-_Google_Art_ProjectFXD.jpg',
  still: '/art/03/still.jpg',
  ratio: 1.367,
  alt: 'The Tower of Babel by Pieter Bruegel the Elder. A huge round tower, still being built, leans over a town and a harbour.',
} as const

export const words = {
  first: { at: [.06, .2], line: 'Babel needed better agents.' },
  why: { at: [.24, .42], line: 'The tower was never finished, because its builders couldn’t understand each other.' },
  // Press and hold on the finished tower: the drawing under the paint, with four notes in ink. `pin` is the spot on the tower: across, up, and its distance
  under: {
    at: [.41, .545], // the shade. The words show while it is complete, .438 to .517
    hint: 'Press and hold to see the drawing under the paint.',
    title: 'How Vitruvius works',
    notes: [
      { pin: '0.06,0.86,17', line: 'The lead agent plans the job and shares it out.' },
      { pin: '-0.62,0.10,15.5', line: 'Builders each take a floor or a zone, and work at the same time.' },
      { pin: '0.58,-0.05,16', line: 'Checkers review the result before it reaches you.' },
      { pin: '-0.84,-0.60,4.6', line: 'You are the king. You accept or reject every part.' },
    ],
  },
  turn: { at: [.6, .7], line: 'Vitruvius is a team of AI agents that understand each other.' },
  project: {
    at: [.78, 1],
    title: 'Vitruvius',
    what: 'Buildings get built twice now: first as a detailed 3D model, then for real. Architects call the model BIM. Vitruvius is a team of AI agents that draws it with you.',
    promise: 'Design the building. Keep the pen.',
    role: 'I’m the founder. It runs on Mac and Windows.',
    link: 'tryvitrivius.com', // spelled this way on purpose, it is the real address
    hint: 'Drag to turn the house.',
  },
} as const

// The wall after the scene, in hanging order. The pictures, their sizes and captions are in public/art/03/shots/shots.json; the alt text for each is here
export const gallery = {
  title: 'Four views of Vitruvius',
  note: 'Screenshots from the app',
  alt: {
    changes: 'A floor plan in Vitruvius. Two rooms are hatched in red, and a list on the right says: 11 changes to review from 2 agents, with the buttons Reject all and Accept all.',
    plan: 'The ground floor plan of a house in black and white, with a dining room, a kitchen, a living room, a hall and a study. Every wall has its length written beside it.',
    floors: 'A white house in 3D with its upper floor lifted off the lower one, so you can look into the rooms of both.',
    night: 'A kitchen at night in warm lamplight, with stools along the counter, a long dining table behind it and a fire burning at the far end.',
  },
} as const
