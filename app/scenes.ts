/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
import { painting as opening } from '@/scenes/01-opening/copy'
import { painting as athens } from '@/scenes/02-athens/copy'
import { painting as babel } from '@/scenes/03-vitruvius/copy'
import { painting as wanderer } from '@/scenes/04-wanderer/copy'
import { painting as cowboy } from '@/scenes/05-cowboy/copy'
import { painting as nightwatch } from '@/scenes/06-nightwatch/copy'
import { painting as aurora } from '@/scenes/07-aurora/copy'
import { painting as youth } from '@/scenes/08-youth/copy'
import { painting as louvre } from '@/scenes/09-louvre/copy'
import { painting as campfire } from '@/scenes/10-campfire/copy'

export type Painting = { at: readonly [number, number]; title: string; painter: string; year: string; museum: string; scan: string; still: string; ratio: number; alt: string }
export type Room = { id: string; dir: string; screens: number; name: string; painting: Painting }

/** The exhibition, in order. `screens` is how much scrolling a scene takes, in screen heights: tune the lengths here. */
export const rooms: Room[] = [
  { id: 'opening', dir: '01-opening', screens: 4.5, name: 'Opening', painting: opening },
  { id: 'who', dir: '02-athens', screens: 3.5, name: 'Who I am', painting: athens },
  { id: 'vitruvius', dir: '03-vitruvius', screens: 7, name: 'Vitruvius', painting: babel },
  { id: 'thrad', dir: '04-wanderer', screens: 3.5, name: 'Thrad', painting: wanderer },
  { id: 'before', dir: '05-cowboy', screens: 3.5, name: 'Before that', painting: cowboy },
  { id: 'watch', dir: '06-nightwatch', screens: 3.5, name: 'Clubs', painting: nightwatch },
  { id: 'nordlys', dir: '07-aurora', screens: 3.5, name: 'Nordlys Labs', painting: aurora },
  { id: 'path', dir: '08-youth', screens: 4.5, name: 'The path', painting: youth },
  { id: 'works', dir: '09-louvre', screens: 4.5, name: 'Other projects', painting: louvre },
  { id: 'contact', dir: '10-campfire', screens: 4.5, name: 'Contact', painting: campfire },
]
