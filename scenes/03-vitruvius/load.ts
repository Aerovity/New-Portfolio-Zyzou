/* Copyright (c) 2026 Abdelaziz Brahmi. All rights reserved. See LICENSE. */
import type { House, Lines } from '@/engine/stage'
import { columns, createHouse, unpack } from './house'
/** The house, and the pieces of line its paint turns into: 32,768 on a laptop, on a phone the 16,384 that matter most */
export async function load(base = '/art/', small = false): Promise<{ house: House; lines: Lines }> {
  const [house, b] = await Promise.all([createHouse(base + '03/', small), unpack(`${base}03/lines${small ? '-s' : ''}.bin`)]), n = b.length / 14, pos = new Int16Array(n * 3), half = new Int16Array(n * 3)
  columns(b, columns(b, 0, n, 3, pos), n, 3, half); return { house, lines: { pos, half, stage: b.slice(n * 12, n * 13), weight: b.slice(n * 13) } }
}
