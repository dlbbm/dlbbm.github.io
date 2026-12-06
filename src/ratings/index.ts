/**
 * The rating write path, which is the dev server's and nowhere else — the same shape as
 * `src/tags`, keyed by post rather than by recording for the same reason.
 */

import type { AxisId, PostId, Rating, RatingLevel } from '../../shared/types/index.js'
import * as mode from '../mode/index.js'

export type Ratings = Partial<Record<AxisId, Rating>>

async function ask<T> (path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${mode.devServerUrl}${path}`, init)
  if (!response.ok) throw new Error(`${path} answered ${response.status}.`)
  return await response.json() as T
}

/**
 * What the recording actually carries, read from the server rather than from the built
 * post, which holds no ratings at all and would be a snapshot anyway.
 */
export async function attachedTo ({ postId }: { postId: PostId }): Promise<Ratings> {
  return (await ask<{ ratings: Ratings }>(`/api/posts/${postId}/ratings`)).ratings
}

/** `'irrelevant'` is a judgement of its own: this axis says nothing about this record. */
export async function rate ({ postId, axisId, level }: {
  postId: PostId
  axisId: AxisId
  level: RatingLevel | 'irrelevant'
}): Promise<Ratings> {
  return (await ask<{ ratings: Ratings }>(`/api/posts/${postId}/ratings/${axisId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ level })
  })).ratings
}

/** Back to never judged, which is not what rating an axis `'irrelevant'` says. */
export async function unrate ({ postId, axisId }: {
  postId: PostId
  axisId: AxisId
}): Promise<Ratings> {
  return (await ask<{ ratings: Ratings }>(`/api/posts/${postId}/ratings/${axisId}`, { method: 'DELETE' })).ratings
}
