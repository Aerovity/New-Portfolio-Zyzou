/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
// What a painting has to tell the engine. How to build one: SCENES.md
import type { Frame, Shot, V3, View } from './world'
/** A lamp inside the painting. dark 0 = off, 1 = everything away from the lamp is black */
export interface Light { at: V3; reach: number; dark: number; colour: V3 }
export interface Scene {
  /** folder in public/art */
  dir: string
  /** width / height of the painting */
  aspect: number
  /** the place on the canvas the paint opens from when it comes loose, and how far away the camera aims there */
  leave: { spot: readonly [number, number]; d: number }
  /** how the painting sits on the screen at rest */
  frame(v: View): Frame
  /** the whole camera path, p 0..1, in the painting's own space */
  camera(p: number, v: View): Shot
  light?(p: number, time: number, at: { x: number; y: number }): Light
  /** how fast the canvas beyond the frame gets dark: 0 = not at all (its rim still fades). Tall paintings: .2, others 1.1 unless said here */
  vig?: number
  /** how far the land runs on below the picture on a narrow screen (the default lets it end in the dark, where the words stand) */
  foot?: number
  /** far land follows the viewer a little when the camera swings round: angle, and distance of the middle */
  swing?(p: number): number
  pivot?: number
}
