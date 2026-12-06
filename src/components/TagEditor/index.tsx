import { useEffect, useState } from 'preact/hooks'
import { Link, useLocation } from 'wouter-preact'
import { clss } from '@design-edito/tools/agnostic/css/clss/index.js'
import { Select } from '@mxfb/tools/components/form-items/Select/index.js'
import type * as built from '../../../shared/types/built.js'
import type { Tag } from '../../../shared/types/index.js'
import * as data from '../../data/index.js'
import * as tags from '../../tags/index.js'
import './styles.css'

const c = clss('tag-editor')

/**
 * The three fields, and the group two of them are fixed to. `tags` is the free one: an
 * entry there reads as `<group>/<name>`, so it reaches any group, the two above
 * included — which is why it holds every tag rather than a subset.
 */
type FieldName = 'genre' | 'playlist' | 'tags'

type GroupAndName = {
  group: string
  name: string
}

const fields: Array<{ name: FieldName, label: string, placeholder: string }> = [
  { name: 'genre', label: 'Genre', placeholder: 'Search or add a genre' },
  { name: 'playlist', label: 'Playlist', placeholder: 'Search or add a playlist' },
  { name: 'tags', label: 'Tags', placeholder: 'group/tag' }
]

function sameText (one: string, other: string): boolean {
  return one.trim().toLowerCase() === other.trim().toLowerCase()
}

function samePair (one: GroupAndName, other: GroupAndName): boolean {
  return sameText(one.group, other.group) && sameText(one.name, other.name)
}

function parseEntry (field: FieldName, entry: string): GroupAndName | null {
  if (field !== 'tags') return { group: field, name: entry.trim() }
  const slash = entry.indexOf('/')
  if (slash < 1) return null
  const group = entry.slice(0, slash).trim()
  const name = entry.slice(slash + 1).trim()
  if (group === '' || name === '') return null
  return { group, name }
}

function membersOf (field: FieldName, pool: Tag[]): Tag[] {
  return field === 'tags' ? pool : pool.filter(tag => sameText(tag.group, field))
}

function entriesOf (field: FieldName, pool: Tag[]): string[] {
  return membersOf(field, pool).map(tag => field === 'tags' ? `${tag.group}/${tag.name}` : tag.name)
}

function findPair (pool: Tag[], wanted: GroupAndName): Tag | undefined {
  return pool.find(tag => samePair(tag, wanted))
}

// The chevron sits outside the word the underline is drawn under, as on the feed: a line
// running beneath an arrow reads as part of the arrow.
function Step ({ label, href, onClick, chevron }: {
  label: string
  href?: string
  onClick?: () => void
  chevron?: 'before' | 'after'
}) {
  const content = <>
    {chevron === 'before' ? <span class={c('word-chevron')}>{'‹ '}</span> : null}
    <span class={c('word')}>{label}</span>
    {chevron === 'after' ? <span class={c('word-chevron')}>{' ›'}</span> : null}
  </>
  if (href !== undefined) return <Link href={href} className={c('step')}>{content}</Link>
  if (onClick !== undefined) return <button class={c('step')} type="button" onClick={onClick}>{content}</button>
  return <span class={c('step', 'inert')}>{content}</span>
}

export type TagEditorProps = {
  post: built.Post
}

/**
 * Qualifies a post, which in truth qualifies the recording it carries. Dev-only, and
 * `pages/Post` is what gates it off `src/mode`.
 *
 * Two sets rather than one: `onChange` moves `wanted` so the three fields agree the
 * instant a chip is added or removed, and `update` — on blur — reconciles it with
 * `stored`, which is only ever what the server has confirmed. A tag typed but not yet
 * written has no id until then.
 */
export function TagEditor ({ post }: TagEditorProps) {
  const [bank, setBank] = useState<Tag[]>(post.tags)
  const [stored, setStored] = useState<Tag[]>(post.tags)
  const [wanted, setWanted] = useState<Tag[]>(post.tags)
  const [strays, setStrays] = useState<Partial<Record<FieldName, string[]>>>({})
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({})
  const [stream, setStream] = useState<built.PostIndexEntry[]>([])
  const [, navigate] = useLocation()

  useEffect(() => {
    void data.visiblePosts().then(setStream).catch(() => { setStream([]) })
  }, [])

  // The built post seeds all three above, so a field has something to show before this
  // lands; `dist/data` is a snapshot, so the server is what says what is really there.
  useEffect(() => {
    void Promise.all([tags.bank(), tags.attachedTo({ postId: post.id })])
      .then(([everyTag, attached]) => {
        setBank(everyTag)
        setStored(attached)
        setWanted(attached)
      })
      .catch(() => { setErrors(current => ({ ...current, tags: 'The tag server did not answer.' })) })
  }, [post.id])

  function change ({ field, value }: {
    field: FieldName
    value: string | string[]
  }): void {
    const entries = (Array.isArray(value) ? value : [value]).filter(entry => entry.trim() !== '')
    const picked: Tag[] = []
    const refused: string[] = []
    for (const entry of entries) {
      const pair = parseEntry(field, entry)
      if (pair === null) {
        refused.push(entry)
        continue
      }
      if (findPair(picked, pair) !== undefined) continue
      picked.push(findPair(wanted, pair) ?? findPair(bank, pair) ?? { id: '', name: pair.name, group: pair.group })
    }
    const untouched = wanted.filter(tag => membersOf(field, [tag]).length === 0)
    setWanted([...untouched, ...picked])
    setStrays(current => ({ ...current, [field]: refused }))
    setErrors(current => ({
      ...current,
      [field]: refused.length === 0 ? undefined : `Not a group/tag pair: ${refused.join(', ')}.`
    }))
  }

  async function commit (field: FieldName): Promise<undefined> {
    let pool = bank
    let storedIds = stored.map(tag => tag.id)

    // Sequential, and it has to be: each route rewrites the whole recordings file, so two
    // calls in flight at once would lose one of the two writes.
    for (const tag of wanted.filter(one => findPair(stored, one) === undefined)) {
      const attachment = await tags.attach({ postId: post.id, group: tag.group, name: tag.name })
      pool = pool.some(known => known.id === attachment.tag.id) ? pool : [...pool, attachment.tag]
      storedIds = attachment.tagIds
    }
    for (const tag of stored.filter(one => findPair(wanted, one) === undefined)) {
      storedIds = (await tags.detach({ postId: post.id, tagId: tag.id })).tagIds
    }

    const committed = storedIds
      .map(id => pool.find(tag => tag.id === id))
      .filter((tag): tag is Tag => tag !== undefined)
    setBank(pool)
    setStored(committed)
    setWanted(committed)
    setStrays(current => ({ ...current, [field]: [] }))
    return undefined
  }

  const place = stream.findIndex(entry => entry.id === post.id)
  const previous = place > 0 ? stream[place - 1] : undefined
  const next = place >= 0 ? stream[place + 1] : undefined

  async function goToRandomPost (): Promise<void> {
    const picked = await data.randomPost()
    if (picked !== undefined) navigate(picked.url)
  }

  return <div class={c()}>
    {fields.map(({ name: field, label, placeholder }) => <Select
      key={field}
      label={label}
      placeholder={placeholder}
      value={[...entriesOf(field, wanted), ...strays[field] ?? []]}
      error={errors[field] ?? null}
      multiple
      creatable
      searchable
      removeItemBtnContent="✖️"
      createOptionContent={query => `✨ create (${query})`}
      updateBehaviour={[['change', 200], ['blur', 0]]}
      onChange={value => { change({ field, value }) }}
      update={async () => await commit(field)}>
      {entriesOf(field, bank).map(entry => <option key={entry} value={entry}>{entry}</option>)}
    </Select>)}
    <nav class={c('nav')}>
      <Step label="prev" href={previous?.url} chevron="before" />
      <Step label="random" onClick={() => { void goToRandomPost() }} />
      <Step label="next" href={next?.url} chevron="after" />
    </nav>
  </div>
}
