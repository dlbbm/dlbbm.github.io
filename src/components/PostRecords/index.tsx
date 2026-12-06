import { useEffect, useState } from 'preact/hooks'
import { clss } from '@design-edito/tools/agnostic/css/clss/index.js'
import type { PostId } from '../../../shared/types/index.js'
import * as records from '../../records/index.js'
import './styles.css'

const c = clss('post-records')

type Shown = {
  label: string
  value: unknown
}

/** One entry per stored record, in the order `data/` would be read to rebuild the post. */
function listOf (found: records.Records): Shown[] {
  const shown: Shown[] = [{ label: `posts — ${found.post.id}`, value: found.post }]
  if (found.recording !== null) shown.push({ label: `recordings — ${found.recording.id}`, value: found.recording })
  if (found.song !== null) shown.push({ label: `songs — ${found.song.id}`, value: found.song })
  for (const song of found.derivedFrom) shown.push({ label: `songs — ${song.id}, derived from`, value: song })
  for (const artist of found.artists) shown.push({ label: `artists — ${artist.name}`, value: artist })
  for (const tag of found.tags) shown.push({ label: `tags — ${tag.group}/${tag.name}`, value: tag })
  for (const slug of found.slugs) shown.push({ label: `slugs — ${slug.kind}/${slug.slug}`, value: slug })
  return shown
}

export type PostRecordsProps = {
  postId: PostId
}

/**
 * The stored records behind a post, raw. Dev-only, and `pages/Post` is what gates it.
 *
 * What the page renders is `build:data`'s join of all of this; these are the lines in
 * `data/` it was built from, which is the only place to read what a command actually
 * wrote.
 */
export function PostRecords ({ postId }: PostRecordsProps) {
  const [shown, setShown] = useState<Shown[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    void records.of({ postId })
      .then(found => { setShown(listOf(found)) })
      .catch(() => { setFailed(true) })
  }, [postId])

  if (failed) return <div class={c()}>
    <p class={c('failed')}>The dev server did not answer.</p>
  </div>
  if (shown === null) return <div class={c()} />
  return <div class={c()}>
    {shown.map(({ label, value }) => <div class={c('record')} key={label}>
      <p class={c('label')}>{label}</p>
      <pre class={c('json')}>{JSON.stringify(value, null, 2)}</pre>
    </div>)}
  </div>
}
