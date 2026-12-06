import { useEffect, useState } from 'preact/hooks'
import { clss } from '@design-edito/tools/agnostic/css/clss/index.js'
import { Select } from '@mxfb/tools/components/form-items/Select/index.js'
import type * as built from '../../../shared/types/built.js'
import type { Tag } from '../../../shared/types/index.js'
import * as tags from '../../tags/index.js'

const c = clss('tag-editor')

/**
 * The three fields, and the groups two of them are fixed to. `tags` is the free one: an
 * entry there is read as `<group>/<name>`, so it reaches any group, the two above
 * included.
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

function parseEntry (field: FieldName, entry: string): GroupAndName | null {
  if (field !== 'tags') return { group: field, name: entry.trim() }
  const slash = entry.indexOf('/')
  if (slash < 1) return null
  const group = entry.slice(0, slash).trim()
  const name = entry.slice(slash + 1).trim()
  if (group === '' || name === '') return null
  return { group, name }
}

function entriesOf (field: FieldName, pool: Tag[]): string[] {
  if (field === 'tags') return pool.map(tag => `${tag.group}/${tag.name}`)
  return pool.filter(tag => sameText(tag.group, field)).map(tag => tag.name)
}

function findTag (pool: Tag[], wanted: GroupAndName): Tag | undefined {
  return pool.find(tag => sameText(tag.group, wanted.group) && sameText(tag.name, wanted.name))
}

export type TagEditorProps = {
  post: built.Post
}

/**
 * Qualifies a post, which in truth qualifies the recording it carries. Dev-only, and
 * `pages/Post` is what gates it off `src/mode`.
 */
export function TagEditor ({ post }: TagEditorProps) {
  const [bank, setBank] = useState<Tag[]>(post.tags)
  const [attached, setAttached] = useState<Tag[]>(post.tags)
  const [drafts, setDrafts] = useState<Partial<Record<FieldName, string[]>>>({})
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({})

  // The post's own tags seed the bank, so a field suggests something before this lands.
  useEffect(() => {
    void tags.bank()
      .then(setBank)
      .catch(() => { setErrors(current => ({ ...current, tags: 'The tag server did not answer.' })) })
  }, [])

  async function commit ({ field, value }: {
    field: FieldName
    value: string | string[]
  }): Promise<string[]> {
    const next = (Array.isArray(value) ? value : [value]).filter(entry => entry.trim() !== '')
    const before = entriesOf(field, attached)
    const refused: string[] = []
    let pool = bank
    let attachedIds = attached.map(tag => tag.id)

    // Sequential, and it has to be: each route rewrites the whole recordings file, so two
    // calls in flight at once would lose one of the two writes.
    for (const entry of next.filter(one => !before.includes(one))) {
      const parsed = parseEntry(field, entry)
      if (parsed === null) {
        refused.push(entry)
        continue
      }
      const attachment = await tags.attach({ postId: post.id, group: parsed.group, name: parsed.name })
      pool = pool.some(tag => tag.id === attachment.tag.id) ? pool : [...pool, attachment.tag]
      attachedIds = attachment.tagIds
    }

    for (const entry of before.filter(one => !next.includes(one))) {
      const parsed = parseEntry(field, entry)
      const tag = parsed === null ? undefined : findTag(attached, parsed)
      if (tag === undefined) continue
      attachedIds = (await tags.detach({ postId: post.id, tagId: tag.id })).tagIds
    }

    const committed = attachedIds
      .map(id => pool.find(tag => tag.id === id))
      .filter((tag): tag is Tag => tag !== undefined)
    setBank(pool)
    setAttached(committed)
    setDrafts(current => ({ ...current, [field]: undefined }))
    setErrors(current => ({
      ...current,
      [field]: refused.length === 0 ? undefined : `Not a group/tag pair: ${refused.join(', ')}.`
    }))
    return entriesOf(field, committed)
  }

  return <div class={c()}>
    {fields.map(({ name: field, label, placeholder }) => <Select
      key={field}
      label={label}
      placeholder={placeholder}
      value={drafts[field] ?? entriesOf(field, attached)}
      error={errors[field] ?? null}
      multiple
      creatable
      searchable
      removeItemBtnContent="✖️"
      updateBehaviour={[['blur', 200]]}
      onChange={value => { setDrafts(current => ({ ...current, [field]: Array.isArray(value) ? value : [value] })) }}
      update={async value => await commit({ field, value })}>
      {entriesOf(field, bank).map(entry => <option key={entry} value={entry}>{entry}</option>)}
    </Select>)}
  </div>
}
