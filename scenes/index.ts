/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// The ten paintings in the order they are scrolled through
import type { Scene } from '@/engine/scene'
import { scene as opening } from './01-opening/scene'
import { scene as athens } from './02-athens/scene'
import { scene as vitruvius } from './03-vitruvius/scene'
import { scene as wanderer } from './04-wanderer/scene'
import { scene as cowboy } from './05-cowboy/scene'
import { scene as nightwatch } from './06-nightwatch/scene'
import { scene as aurora } from './07-aurora/scene'
import { scene as youth } from './08-youth/scene'
import { scene as louvre } from './09-louvre/scene'
import { scene as campfire } from './10-campfire/scene'
export const SCENES: Scene[] = [opening, athens, vitruvius, wanderer, cowboy, nightwatch, aurora, youth, louvre, campfire]
/** The scene that ends in a real house instead of loose paint */
export const HOUSE = 2
