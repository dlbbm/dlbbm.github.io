/**
 * Positioning a recording on an axis — the one write path the dev server's routes and a
 * future command both go through, the way `_tags` is for tags.
 */

import * as axes from '../../shared/axes/index.js'
import type { AxisId, Rating, RatingLevel, Recording } from '../../shared/types/index.js'
import { toTimestamp } from '../_date/index.js'

const levels: RatingLevel[] = [-2, -1, 1, 2]

export function isAxisId (value: string): value is AxisId {
  return axes.find(value) !== undefined
}

export function isLevel (value: unknown): value is RatingLevel {
  return levels.some(level => level === value)
}

/** `true` when the recording moved, which is what tells a caller to persist. */
export function rate (recording: Recording, axisId: AxisId, level: RatingLevel | 'irrelevant'): boolean {
  if (recording.ratings[axisId]?.level === level) return false
  const rating: Rating = { level, ratedOn: toTimestamp(new Date()) }
  recording.ratings[axisId] = rating
  return true
}

/** Back to never judged, which is not what rating an axis `'irrelevant'` says. */
export function unrate (recording: Recording, axisId: AxisId): boolean {
  if (recording.ratings[axisId] === undefined) return false
  /* eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- the keys are a closed union, and absence is what « never judged » is stored as */
  delete recording.ratings[axisId]
  return true
}
