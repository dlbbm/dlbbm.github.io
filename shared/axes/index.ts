/**
 * The nine axes a recording is positioned on, and the words each degree is read as.
 *
 * Code rather than a collection in `data/`: these were decided once, against the music
 * emotion literature, and a tenth is an edit here — not something a qualifying session
 * can mint the way it mints a tag. Valence and arousal (`dark-bright`, `calm-energetic`)
 * are the two the research agrees on, `easy-tense` is Thayer's rotation of the same
 * plane, `present-nostalgic` is the corner those two collapse and the one this archive is
 * full of, and the last five describe the record rather than the feeling.
 */

import type { AxisId, RatingLevel } from '../types/index.js'

export type Axis = {
  id: AxisId
  low: string
  high: string
}

/** Two words per axis, since the four labels derive: `very <low>`, `<low>`, `<high>`, `very <high>`. */
export const all: Axis[] = [
  { id: 'calm-energetic', low: 'calm', high: 'energetic' },
  { id: 'dark-bright', low: 'dark', high: 'bright' },
  { id: 'easy-tense', low: 'easy', high: 'tense' },
  { id: 'present-nostalgic', low: 'present', high: 'nostalgic' },
  { id: 'sparse-dense', low: 'sparse', high: 'dense' },
  { id: 'acoustic-electronic', low: 'acoustic', high: 'electronic' },
  { id: 'polished-raw', low: 'polished', high: 'raw' },
  { id: 'repetitive-developing', low: 'repetitive', high: 'developing' },
  { id: 'conventional-strange', low: 'conventional', high: 'strange' }
]

export function find (id: string): Axis | undefined {
  return all.find(axis => axis.id === id)
}

export function label (axis: Axis, level: RatingLevel): string {
  if (level === -2) return `very ${axis.low}`
  if (level === -1) return axis.low
  if (level === 1) return axis.high
  return `very ${axis.high}`
}
