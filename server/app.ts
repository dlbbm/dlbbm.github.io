/**
 * Dev-only tag editing, reachable from the front while `npm start` is running.
 *
 * Never built, never deployed: `server/` sits outside everything `build` and `deploy`
 * touch, and nothing in `dist/` ever points at it. A write here goes straight to `data/`,
 * the same files every CLI command reads and rewrites — `readDb` fresh on every request,
 * never cached, so an edit made through `post:edit` in a terminal while this is running is
 * never shadowed by a stale copy.
 */

import http from 'node:http'
import cors from 'cors'
import express, { type Request, type Response } from 'express'
import { styles } from '@design-edito/tools/agnostic/misc/logs/styles/index.js'
import type { Recording, Tag } from '../shared/types/index.js'
import { append, readDb, write, type Db } from '../scripts/_db/index.js'
import { isAxisId, isLevel, rate, unrate } from '../scripts/_ratings/index.js'
import { attachTag, detachTag, resolveTag } from '../scripts/_tags/index.js'

const PORT = Number(process.env.DEV_SERVER_PORT ?? 3001)

const app = express()
app.use(cors())
app.use(express.json())

/**
 * The recording a post carries, which is what every write here lands on. `null` covers a
 * post that is not there and a post whose recording is not either — the second being a
 * dangling reference `data:check` reports, never a state a caller can do anything about.
 */
function recordingOfPost (postId: string, db: Db): Recording | null {
  const post = db.posts.find(candidate => candidate.id === postId)
  if (post === undefined) return null
  return db.recordings.find(candidate => candidate.id === post.recordingId) ?? null
}

app.get('/api/tags', async (req: Request, res: Response) => {
  const db = await readDb()
  const group = typeof req.query.group === 'string' ? req.query.group.toLowerCase() : null
  res.json(group === null ? db.tags : db.tags.filter(tag => tag.group.toLowerCase() === group))
})

/** Every post's genres in one answer, for the dev-only column the listing shows. */
app.get('/api/genres', async (req: Request, res: Response) => {
  const db = await readDb()
  const genres: Record<string, string[]> = {}
  for (const post of db.posts) {
    const recording = recordingOfPost(post.id, db)
    if (recording === null) continue
    const names = recording.tagIds
      .map(tagId => db.tags.find(candidate => candidate.id === tagId))
      .filter(tag => tag !== undefined)
      .filter(tag => tag.group.toLowerCase() === 'genre')
      .map(tag => tag.name)
    if (names.length > 0) genres[post.id] = names
  }
  res.json({ genres })
})

app.get('/api/posts/:postId/tags', async (req: Request<{ postId: string }>, res: Response) => {
  const db = await readDb()
  const recording = recordingOfPost(req.params.postId, db)
  if (recording === null) {
    res.status(404).json({ error: 'No such post' })
    return
  }
  const tags = recording.tagIds
    .map(tagId => db.tags.find(candidate => candidate.id === tagId))
    .filter(tag => tag !== undefined)
  res.json({ tags })
})

/** Every stored record the post reaches, raw, for the dev-only reader that shows them. */
app.get('/api/posts/:postId/records', async (req: Request<{ postId: string }>, res: Response) => {
  const db = await readDb()
  const post = db.posts.find(candidate => candidate.id === req.params.postId)
  if (post === undefined) {
    res.status(404).json({ error: 'No such post' })
    return
  }
  const recording = db.recordings.find(candidate => candidate.id === post.recordingId)
  const song = db.songs.find(candidate => candidate.id === recording?.songId)
  const derivedFrom = db.songs.filter(candidate => song?.derivedFromSongIds.includes(candidate.id) === true)
  const artistIds = new Set([
    ...recording?.byArtistIds ?? [],
    ...recording?.featuringArtistIds ?? [],
    ...recording?.remixedByArtistIds ?? [],
    ...song?.originalArtistIds ?? [],
    ...derivedFrom.flatMap(candidate => candidate.originalArtistIds)
  ])
  const artists = db.artists.filter(candidate => artistIds.has(candidate.id))
  res.json({
    post,
    recording: recording ?? null,
    song: song ?? null,
    derivedFrom,
    artists,
    tags: db.tags.filter(candidate => recording?.tagIds.includes(candidate.id) === true),
    slugs: db.slugs.filter(candidate => artistIds.has(candidate.targetId))
  })
})

app.post('/api/posts/:postId/tags', async (req: Request<{ postId: string }>, res: Response) => {
  const { group, name } = req.body as { group?: unknown, name?: unknown }
  if (typeof group !== 'string' || group.trim() === '' || typeof name !== 'string' || name.trim() === '') {
    res.status(400).json({ error: 'group and name are required' })
    return
  }

  const db = await readDb()
  const recording = recordingOfPost(req.params.postId, db)
  if (recording === null) {
    res.status(404).json({ error: 'No such post' })
    return
  }

  const created: Tag[] = []
  const tag = resolveTag(name, group, db.tags, created)
  const attached = attachTag(recording, tag.id)
  if (created.length > 0) await append('tags', created)
  if (attached) {
    await write('recordings', db.recordings.map(candidate =>
      candidate.id === recording.id ? recording : candidate))
  }
  console.log(styles.light(`> ${tag.group}/${tag.name} attached to recording ${recording.id}`))
  res.json({ tag, tagIds: recording.tagIds })
})

app.get('/api/posts/:postId/ratings', async (req: Request<{ postId: string }>, res: Response) => {
  const db = await readDb()
  const recording = recordingOfPost(req.params.postId, db)
  if (recording === null) {
    res.status(404).json({ error: 'No such post' })
    return
  }
  res.json({ ratings: recording.ratings })
})

app.put('/api/posts/:postId/ratings/:axisId', async (req: Request<{ postId: string, axisId: string }>, res: Response) => {
  const { level } = req.body as { level?: unknown }
  if (!isAxisId(req.params.axisId)) {
    res.status(400).json({ error: 'No such axis' })
    return
  }
  if (level !== null && !isLevel(level)) {
    res.status(400).json({ error: 'level is -2, -1, 1, 2 or null' })
    return
  }

  const db = await readDb()
  const recording = recordingOfPost(req.params.postId, db)
  if (recording === null) {
    res.status(404).json({ error: 'No such post' })
    return
  }

  if (rate(recording, req.params.axisId, level)) {
    await write('recordings', db.recordings.map(candidate =>
      candidate.id === recording.id ? recording : candidate))
    console.log(styles.light(`> ${req.params.axisId} ${String(level)} on recording ${recording.id}`))
  }
  res.json({ ratings: recording.ratings })
})

app.delete('/api/posts/:postId/ratings/:axisId', async (req: Request<{ postId: string, axisId: string }>, res: Response) => {
  if (!isAxisId(req.params.axisId)) {
    res.status(400).json({ error: 'No such axis' })
    return
  }

  const db = await readDb()
  const recording = recordingOfPost(req.params.postId, db)
  if (recording === null) {
    res.status(404).json({ error: 'No such post' })
    return
  }

  if (unrate(recording, req.params.axisId)) {
    await write('recordings', db.recordings.map(candidate =>
      candidate.id === recording.id ? recording : candidate))
    console.log(styles.light(`> ${req.params.axisId} unrated on recording ${recording.id}`))
  }
  res.json({ ratings: recording.ratings })
})

app.delete('/api/posts/:postId/tags/:tagId', async (req: Request<{ postId: string, tagId: string }>, res: Response) => {
  const db = await readDb()
  const recording = recordingOfPost(req.params.postId, db)
  if (recording === null) {
    res.status(404).json({ error: 'No such post' })
    return
  }

  const detached = detachTag(recording, req.params.tagId)
  if (detached) {
    await write('recordings', db.recordings.map(candidate =>
      candidate.id === recording.id ? recording : candidate))
    console.log(styles.light(`> tag ${req.params.tagId} detached from recording ${recording.id}`))
  }
  res.json({ tagIds: recording.tagIds })
})

const server = http.createServer(app)
server.listen(PORT, () => {
  console.log('')
  console.log(styles.title('Tag server listening...'))
  console.log(styles.light(`> http://localhost:${PORT}`))
})
server.on('error', (error: NodeJS.ErrnoException) => {
  console.log(styles.error(error.code === 'EADDRINUSE' ? `Port ${PORT} is already in use.` : error.message))
  process.exit(1)
})
