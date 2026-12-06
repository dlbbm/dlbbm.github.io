/**
 * The stored records behind one post, read raw from the dev-only server — what `data/`
 * holds, before `build:data` joins any of it.
 */

import type { Artist, PostId, Post, Recording, Slug, Song, Tag } from '../../shared/types/index.js'
import * as mode from '../mode/index.js'

export type Records = {
  post: Post
  recording: Recording | null
  song: Song | null
  derivedFrom: Song[]
  artists: Artist[]
  tags: Tag[]
  slugs: Slug[]
}

export async function of ({ postId }: { postId: PostId }): Promise<Records> {
  const response = await fetch(`${mode.devServerUrl}/api/posts/${postId}/records`)
  if (!response.ok) throw new Error(`records answered ${response.status}.`)
  return await response.json() as Records
}
