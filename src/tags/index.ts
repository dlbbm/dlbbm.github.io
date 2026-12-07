/**
 * The tag write path, which is the dev server's and nowhere else — `server/app.ts` is the
 * only thing that can write to `data/`, and a production bundle never reaches here.
 *
 * Each route is keyed by a post, not by a recording: a post carries exactly one
 * `recordingId`, so the server resolves it and the caller never has to know that tags live
 * on the recording.
 */

import type { PostId, Tag, TagId } from '../../shared/types/index.js'
import * as mode from '../mode/index.js'

async function ask<T> (path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${mode.devServerUrl}${path}`, init)
  if (!response.ok) throw new Error(`${path} answered ${response.status}.`)
  return await response.json() as T
}

/** Every tag that exists, whatever its group — what the three fields suggest from. */
export async function bank (): Promise<Tag[]> {
  return await ask<Tag[]>('/api/tags')
}

/**
 * What the recording actually carries, read from the server rather than from the built
 * post: `build:data` runs on demand, so `dist/data` is a snapshot that a write leaves
 * behind until the next build.
 */
export async function attachedTo ({ postId }: { postId: PostId }): Promise<Tag[]> {
  return (await ask<{ tags: Tag[] }>(`/api/posts/${postId}/tags`)).tags
}

/** Every post's genres at once, which is what the dev-only listing column reads. */
export async function genresByPost (): Promise<Record<PostId, string[]>> {
  return (await ask<{ genres: Record<PostId, string[]> }>('/api/genres')).genres
}

export type Attachment = {
  tag: Tag
  tagIds: TagId[]
}

/** Mints the tag when the `group`/`name` pair is new, which is what makes a field creatable. */
export async function attach ({ postId, group, name }: {
  postId: PostId
  group: string
  name: string
}): Promise<Attachment> {
  return await ask<Attachment>(`/api/posts/${postId}/tags`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ group, name })
  })
}

export async function detach ({ postId, tagId }: {
  postId: PostId
  tagId: TagId
}): Promise<{ tagIds: TagId[] }> {
  return await ask<{ tagIds: TagId[] }>(`/api/posts/${postId}/tags/${tagId}`, { method: 'DELETE' })
}
