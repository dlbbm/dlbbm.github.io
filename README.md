# De la bien bonne musique

The blog, rebuilt: a database of posts under `data/`, a handful of commands to administer
it, and a Preact app that reads what the build emits.

One post is one recording of one song, credited to one or more artists, with somewhere to
hear it. The shapes live in [`types/index.ts`](./types/index.ts), which says for each one
how it maps onto schema.org and where it deliberately diverges.

**Nothing in the archive is authoritative about itself.** Every name, title and place came
out of a Tumblr post typed by hand at the time, and the import only split those strings in
two — so a spelling in `data/` is one person's typing from years ago and not a record of
what the act calls itself. It is evidence, often the best there is, never a source of
truth: that is why every pass over these strings asks rather than substitutes, and why
`keep ours` is an answer and not a refusal.

## Layout

- **`IDEAS.md`** — posts to write one day, one markdown bullet each, free text. Not a
  collection: nothing parses it, `post:create` only offers the list and strikes off the
  line it was handed. Hand-editable, and `idea` is the shortcut — it prints what is
  noted, then asks for one idea after another until `quit`.
- **`reviewed-duplicate-pairs.ndjson`** — pairs `data:merge-duplicates` offered and was
  told are two things, not one — only those, a merged pair leaving nothing to remember —
  so the same two records are not asked about again. Not a cache: the decision has no
  other home, nothing in `data/` says two names were compared and found apart.
  Hand-editable — dropping a line makes that pair askable again.
- **`reviewed-places.ndjson`** — every venue and city string `data:places` has offered and
  was told to keep or rename, so the walk does not ask about it again. Same reasoning,
  same shape: hand-editable, and dropping a line reopens that string.
- **`data/`** — the database, hand-editable, committed. Six NDJSON files, one record per
  line, appended in creation order and never rewritten by a build, plus `about.json`.
- **`shared/`** — the only space `src/` and `scripts/` are allowed to import from, and the
  reason they never import from each other: `types/` holds the shapes `data/` holds
  (`index.ts`) and the ones the build emits for the front (`built.ts`), `routes/` the URL
  patterns, so the app and the shell generator cannot disagree about what a URL looks like.
- **`scripts/`** — one directory per command, named after it: `npm run post:create` is
  `scripts/post-create`. Compiled in place, next to its sources. A `_` prefix means the
  directory is not a command: the shared helpers. `USELESS-NOW-data-import` is the
  migration that ran once and must never run again, named so that nobody wonders.
- **`server/`** — a dev-only Express server (`npm start` only, never `build` or `deploy`):
  while it runs, the front can attach and detach tags on a post's recording through a
  small HTTP API instead of a CLI prompt. Reads `data/` fresh on every request, so a CLI
  edit made while it is running is never shadowed by a stale copy.
- **`src/`** — the Preact app: `index.tsx` mounts it and holds the routes, `index.html` is
  the page `build:shells` fills in once per URL, and `components/`, `data/`, `fetched/`,
  `format/`, `mode/`, `pages/`, `styles/` and `title/` are what it is made of. Nothing
  generated lives here.
- **`dist/`** — everything the site is made of, written by the build and served as is, in
  development as well as in production. Never committed.

## Running it

| Command | What it does |
| --- | --- |
| `npm start` | `start:prepare`, then watches `src` and `server`, serves `dist` on port 3000, and runs the tag-editing server on port 3001 |
| `npm run start:prepare` | What `start` needs in `dist` before the watchers: `clean:dist`, `build:data`, `build:shells`, `build:server`. Not `build:src` — the bundle is the watcher's |
| `npm run build` | `clean:dist`, then `build:data`, `build:src` and `build:shells` |
| `npm run deploy` | Builds and pushes `dist` to the `production` branch |
| `npm run typecheck` | `check:scripts` and `check:src` |
| `npm run post` | Writes a post, by asking for it (alias of `post:create`), then offers the MusicBrainz lookup |
| `npm run post:edit` | Asks a post again, prefilled, and offers the lookup when its names have never been read. Takes `-- <postId>` |
| `npm run post:delete` | Removes a post and its recording. Takes `-- <postId>` |
| `npm run post:names-lookup` | Walks the posts never read against MusicBrainz — `look up` one, or `auto look up` to sweep and leave the decisions for the end. Opens on what is put aside. Takes `-- <postId>` |
| `npm run artist:merge` | Joins two artists into one. Takes `-- <from> <into>` |
| `npm run song:edit` | Asks a work again, prefilled. Takes `-- <songId>` |
| `npm run song:merge` | Joins two works into one. Takes `-- <from> <into>` |
| `npm run idea` | Notes ideas for posts in `IDEAS.md`, asking until `quit`. Takes `-- <text>` for one |
| `npm run idea:delete` | Strikes ideas off `IDEAS.md` |
| `npm run list` | Shows what is in the data. Also `list:posts`, `list:artists`, … |
| `npm run data:check` | Reads the data against itself. Also `data:check-references`, `data:check-orphans`, `data:check-duplicates` |
| `npm run data:merge-duplicates` | Drops the slug lines written twice, then walks every pair the duplicate pass finds, artists and works alike |
| `npm run data:places` | Lists every venue and city string with its count, and renames one everywhere |

The pieces are meant to be run on their own as much as together: `build:data`, `build:src`
and `build:shells` each do one thing, `watch:src` and `serve:dist` are what `start`
composes, and `clean:scripts` is what `build:scripts` runs first.

**`start` does not run `build`, and the difference is the mode.** `build:src` pins
`DLBBM_MODE=production`, since a deploy is the only thing that reads it; `watch:src` sets
nothing and therefore builds for development. Opening `start` with a whole `build` wrote a
production bundle that the watcher's first pass overwrote a second later — wasted work,
and a window at startup where `serve:dist` served a bundle with every dev-only branch
compiled out. `start:prepare` is `build` minus the bundle, which is the watcher's to
write.

**A whole `build` starts from an empty `dist`.** Only `build:data` clears what it owns, so
a shell for a post deleted since would otherwise sit there for ever and ship with the next
deploy — 2856 of them had piled up by the time anyone looked. Run on its own, `build:shells`
still only writes, which is what makes it quick to re-run; `clean:dist` is the one that
makes a build true.

`build:data` is also the only thing that creates a missing slug, and the only write any
build makes to `data/`. An artist with no slug has no URL and no page, so the build names
the ones it found, says `slugs.ndjson` is about to be appended to, and asks — answering no
stops it as before. Every command that names an artist already creates one as it goes, so
this fires only after `data/` was edited by hand, which is why it is a question and not a
command of its own to go and run.

Two typecheck passes rather than one, because `src` is a different language setting from
the rest: it is JSX resolved for the bundler, while `scripts` is NodeNext and emits.

## How it is served

The site is a Preact app that fetches JSON. The build does every join, so the browser
never resolves an id: `build:data` reads `data/` and writes `dist/data/` as `posts.json`,
the whole stream in order and lean, one file per post, one per artist, and the index
`/artists` needs.

Pagination belongs to the front, not to the build. It fetches `posts.json` once, drops
what is still ahead of now, and page N is a slice of what remains — always ten, whatever
the build thought. Pages cut at build time would read short, and fixed-size slabs would
leave the front unable to say where page ten starts without reading the nine before it.

A post marked `hidden` is dropped at that point: it is a standing decision, so nothing
ships. A scheduled post — one whose `publishedOn` is still ahead — does ship, and the front
is what withholds it, which is the only way it can appear at the minute it names instead of
at the next deploy. So anything that displays a post compares `publishedOn` with now first.
The trade is that a scheduled post's JSON and its shell can be read before its date.

`build:shells` then writes one HTML file per URL, each carrying its own `<title>` and
OpenGraph tags, so a link pasted into a conversation says what it is. They all load the
same bundle; the content still arrives as JSON.

`deploy` copies `dist/` into a worktree on the `production` branch, which is what GitHub
Pages serves, and pushes it. A worktree rather than a checkout, so it never moves the
branch you are working on. It refuses a dirty tree, since the commit it names has to
exist, and it keeps a normal history there rather than squashing: `production` is derived
in full from that commit, so nothing in it is worth a force push. It is the only command
in this repository that pushes.

# Roadmap

**Everything open is in the table, and the `##` sections below hold the detail in its
order.** What is finished is compressed into « What is behind this table » and out of the
rows — git holds the history, so this holds what is ahead.

| | scope | what to do |
| --- | --- | --- |
| 1 | `mf-tools`, `pages/Post` | **The rating interface** — a `select-range` input in `mf-tools` (shape still to settle), then the editor that writes the nine axes through it |
| 2 | qualification | **The objective: the 407 recordings qualified.** 25 carry a genre; the criteria are in [`GENRES.md`](./GENRES.md). Genre tagging is paused while the axes get their interface |
| 3 | front | **The loading and failed states**, which no stylesheet has ever matched |
| 4 | `deploy` | **Live.** The first run of a command written and never run — the only one here that pushes |
| 5 | axes | After publication: era split in two, geography, lyrical themes, and the lookup proposing genres |
| 6 | later | A take's `nature`, a scheduled post coming of age in an open tab, the helpers tour |

## What is behind this table

**The mood fork — answered 2026-12-06, and it chose the bipolar axes.** Nine of them, in
`shared/axes` as code rather than a collection in `data/`: `calm-energetic`,
`dark-bright`, `easy-tense`, `present-nostalgic`, `sparse-dense`, `acoustic-electronic`,
`polished-raw`, `repetitive-developing`, `conventional-strange`. **Four degrees and no
middle** — `-2 | -1 | 1 | 2` — because the trap the literature names is that raters avoid
the extremes, so a five-level scale behaves like a three-level one; with no `0` to retreat
to, a rating leans. A `null` level is a stored judgement — this axis says nothing about
this record — and absence means « not rated yet », and `ratedOn` exists because one rater drifts over months — the research puts ten
to twenty of them at the threshold of a stable estimate, so these numbers are a point of
view with a date on it, which the shape admits rather than hides. Valence and arousal are
the two the research agrees on ([Russell's circumplex][circumplex], and a
[2010 comparison][gems] finding the plain two-dimensional model the most consistent of
three); `present-nostalgic` is the corner those two collapse, and the corner this archive
is full of. [Pandora's Music Genome Project][genome] is the maximal version of the same
idea, and its thirty salaried analysts are the warning next to the proof.

**The tag editor — built.** Three `Select`s in `pages/Post` behind `DLBBM_MODE` — `Genre`,
`Playlist`, and a free `Tags` field reading `<group>/<name>` — searchable, creatable,
multiple. Two sets rather than one: `wanted` moves on `change` so the three fields agree
the instant a chip moves, `stored` is only ever what the server confirmed, and `update`
reconciles on blur. The behaviour is `[['change', 200], ['blur', 0]]` because a chip's ✖️
focuses nothing, so a removal under `blur` alone never reached the server. Prev / random /
next sit under the fields, and under those the raw records block — one `<pre>` per stored
record, read straight from `data/` by a route of its own, so it owes nothing to a build.
The dev server is not the tag server: `DLBBM_DEV_SERVER`, `mode.devServerUrl`.

**The genre criteria — settled 2026-12-06, in [`GENRES.md`](./GENRES.md).** Eight rows —
`Pop`, `Rock`, `Alt-Pop`, `Folk`, `Chanson`, `Electronic`, `Classical`, `Experimental` —
each with a positive, audible criterion, plus the rules that place a record in one. The
load-bearing ones: a criterion names the result and never the means that usually produces
it; rows nest, so the most specific fit is tagged and never its parent alongside it; two
rows only for orthogonal criteria each fully met; and a genre belongs to a recording, not
to an artist. There is no closed list of twenty genres settled in advance — the vocabulary
is read off what the archive needs as the tagging happens, which is why the eight rows
arrived one at a time.

**The review — done.** `data:review` walked all 401 archived posts and every recording has
something to play: 406 YouTube and one Mixcloud across 407 recordings, where the import had
flagged 106 posts with no embed left at all. `IMPORT-REVIEW.md`, the `data:review` command
and the cursor file are deleted, the report having been written whole by the import and
left further behind by every answer that went into `data/`. `post:edit` is what edits one
post now, and `scripts/USELESS-NOW-data-import` holds the import itself, out of the
commands and not to be run.

**The data — done, and `data:check` answers zero on every count**, verified 2026-12-06
over 423 artists, 423 slugs, 404 songs, 407 recordings and 407 posts: no dangling
reference, no stranded file, no orphan, no duplicate pair, no doubled slug line. What it
took: the 62 records nothing pointed at deleted one at a time, the 31 pairs answered with
`data:merge-duplicates`, the 340 slug lines the import wrote twice dropped, the US city
strings and the two stray lowercase articles swept with `data:places`, and all 423 artist
names read against MusicBrainz through `post:names-lookup`. The rules those passes settled
are conventions now, not roadmap — [`CLAUDE.md`](./CLAUDE.md)'s « Artist names » and
« Place names » hold them. `reviewed-duplicate-pairs.ndjson` and `reviewed-places.ndjson`
are the memory that keeps a decision from being asked twice.

**Two front audits — answered.** A read of all 1404 lines of `src/` on 13 November, then a
second one on 18 November taken fresh against one standard — the code is its own
documentation, the path says the scope, a symbol never repeats it. Both are closed and
nothing in either changed what a reader sees, beyond a date's zero-padding. What they left
behind, in the code rather than in prose: one fetching protocol in `src/fetched`
(`useFetched` holding the race once), `components/WhenLoaded` for the five-line preamble
every page opened with, `components/Notice` telling « there is nothing here » from « this
did not load » off the status code — a 404 is an absence on a site served as files,
anything else is a failure — every shared module prefixing its symbols with its own
directory, `utils/` flattened into `src/data`, `fetched`, `format`, `preview`, `title`,
`page` meaning pagination and nothing else, `Feed` named apart from `Posts`, and
`FileMedia` deleted with the front's `file` branch. The one thing they deliberately did
not answer is row 3.

**The color system — closed 2026-12-06.** The approach that survives is the one in
`mf-tools/src/styles/@mfui`, and nothing here drifts from it. There was no question to
answer in the end: the dress reads no accent fill at all — the suggestion list's active
option sits on `--elevation-bg-color` with plain `--text-color` — so `--on-accent-text-color`
had no subject, and the `.accented` / `.inverted` sub-scopes stay unbuilt, here as in
`lm-tools`. What the pass did instead was align the list: `src/styles/index.css` declares
exactly the nine roles the sheet reads plus the bank's `--accent-color`, the three roles
nothing read are gone from both themes (`--elevation-border-color`, `--error-bg-color`,
`--error-border-color`), and `--elevation-bg-color` is flattened against `--bg-color`
rather than translucent, for the reason `@mfui`'s own theme states — the panel is
positioned over whatever is below it. The three colors of the mark are the only thing this
site adds to that list, and the « lit » alternate palette is no longer kept anywhere.

**The publication plumbing — written.** `/pending` lists every scheduled post in full,
soonest first, in no nav and in no link, the URL itself being what grants it. There is no
preview mode beside it: a `?preview` query was the first shape and is gone, and what
replaced it is `src/mode` — a development bundle shows a scheduled post everywhere, since
the one reader of a dev build is the person who scheduled it, while a production bundle
drops the branch entirely. A pasted link says a sentence rather than a count, `og:type`
being `article` on a post and `website` elsewhere. And `describePost` reads its date in
words through `timestampAsWords`, shared by `post:edit`, `post:names-lookup` and
`npm run list`.

## 1. The rating interface

**The input comes first, and its shape is not settled.** The nine axes are four discrete
degrees with no middle, which is not a slider and not a plain select either: a slider
implies a continuum and invites a centre that does not exist, while a select hides that
the four values are ordered and bipolar. The working name is `select-range`, it belongs in
`mf-tools` rather than here — a sister interface rating anything on a bipolar scale wants
the same control — and what it should actually be is the first thing to discuss.

What the control has to carry, whatever it turns out to be: the two pole words as its
labels, since `shared/axes` generates `very <low> | <low> | <high> | very <high>` from
them; four positions with no neutral; a fifth state for a `null` level, which is a
judgement and not an absence; and an unset state distinct from both. Nine of them on one
post means the whole set has to be readable at a glance, so the editor's layout is part of
the question rather than something to decide afterwards.

**The write path is already there.** `PUT` and `DELETE /api/posts/:postId/ratings/:axisId`
exist, `scripts/_ratings` backs them, and `data:check` already reports an unknown axis or
an impossible level. All 407 recordings carry a backfilled empty `ratings` map. So this row
is an interface and nothing else.

**Ratings do not go into `dist/data`** — decided by default, revisit if wrong. Nothing
renders them, the editor will read them raw the way the records block does, and shipping
them would publish personal judgements on the next `deploy` for no reader.

## 2. Qualifying the recordings

**25 of 407 carry a genre**, and [`GENRES.md`](./GENRES.md) is what places the next one —
read it before tagging rather than re-deriving a criterion. Genre tagging is paused while
the axes get their interface; the editor itself is built and nothing blocks resuming.

**Genre and style are nothing other than tags** — the flat `{ id, name, group }` shape
already built, `group` a plain string with no closed union, read advisory rather than
enforced, the same posture `data:check` takes everywhere else in this data. Nothing stops a
recording from carrying several of either; staying close to one genre is discipline kept at
the point of tagging, not a rule the shape enforces.

**What the references still teach, even with no closed list to pick from.**
[Discogs][discogs] splits two levels and declines to nest them — around fifteen genres
against a few hundred styles, carried as separate lists, which is why `Disco` turns up
under Electronic and under Funk / Soul alike. [MusicBrainz][mbgenres] is flat, one
alphabetical vocabulary of some 1800 terms from `2 tone` to `zydeco`, grown out of
community tags — the one list here importable wholesale, mostly as a style bank given its
size. Rate Your Music keeps the biggest tree and splits it in three — genres, mood/texture
descriptors, and scenes & movements — the strongest argument that mood is its own axis and
not a loose genre. The Library of Congress' [LCGFT][lcgft] is the one authoritative,
maintained vocabulary of the lot, and coarse about popular music exactly where this blog
does not need the precision.

## 3. The loading and failed states

`components/WhenLoaded` emits `--loading` and `--failed` on the page's own block, and
nothing in `src/` selects either — so a loading page is an empty `<div>` and a failed read
is the `Notice` on its own. Designing that state was left out of a rename pass rather than
decided against, and it is the one front item both audits left open. The three pages that
also have a `missing` state keep it inside the renderer.

## 4. The first `deploy`

**Written, and it has never run.** It copies `dist/` into a worktree on the `production`
branch, which is what GitHub Pages serves, and it is the only command here that pushes.
`production` holds a single placeholder `index.html` from 13 November, so Pages has a branch
to point at and has never served real content. What a first run asks for beyond pressing
go: Pages pointed at that branch, a read of a handful of shells and their OpenGraph tags as
they actually render, and a look at the 404. `build:shells` writes `/pending` a shell too,
Pages serving files and not routes, so `/post/:id` for a scheduled post still reads as
absent until its date — `/pending` is the only place to read it early.

## 5. The axes, after publication

**Era wants splitting in two**, and Rate Your Music reached the same conclusion
independently with a separate `scenes & movements` tree. A decade is rigid and derivable
from a date; `summer of love` or `madchester` is a scene, a named vocabulary tied to a place
*and* a moment. One field cannot do both.

**Geography has a shape to copy, and half of it is already here.** MusicBrainz models `area`
as a place entity with a real hierarchy — Detroit inside Michigan inside the US — which is
what makes `Detroit techno` also answer a question about American music. `Place` already
carries venue, city and country for `performedAt`. It is also where « variété française »
goes rather than into a genre row: a nationality is not a sound, so that instinct
decomposes into `genre/Pop` plus a geography and an era.

**Lyrical themes is the one with nothing to borrow.** [AllMusic][allmusic] has Themes, but
they are occasions — late night, road trip — not subjects. No controlled vocabulary of
lyrical subject matter is in general use, so that axis is where something would be
invented, and probably where a loose tag beats a scale.

**The lookup gets revisited here.** `post:names-lookup` reads a post's names against
MusicBrainz one post at a time, and MusicBrainz also carries genres on its artists, releases
and recordings — so once the axes are settled, that same walk is the obvious place to
propose them, and this register the obvious bank to propose them from. What the walk should
become, and whether a proposed genre is answered the way a name is, is a question to take
then: the shape of the axes decides it.

## 6. Later, in no fixed order

- **A `nature` beside each `derivedFromSongIds` entry** — `medley`, `sample`,
  `arrangement`. Left out on purpose: the count carries the only distinction the front
  makes today, and a work built on exactly one other work shows nothing rather than
  claiming to be a medley. MusicBrainz puts that information on the relationship rather
  than on either record, which is the shape to copy the day it is wanted.
- **A scheduled post coming of age while the tab is open.** Three of the 407 are pending
  today, and `posts.json` gives the trigger for free: the nearest `publishedOn` ahead of
  now. Schedule one timer at a time, capped at around ten minutes and re-armed on each
  fire, and re-check on `visibilitychange` — a sleeping laptop makes a long timer fire
  late, and `setTimeout` overflows past 24.8 days anyway. When it fires, prepend rather
  than re-slice: a page showing eleven posts until the reader navigates is gentler than a
  post vanishing under their eyes. A client whose clock is behind shows it late, which is
  nobody's problem.
- **A tour of the helpers, to see what climbs.** `scripts/_date`, `_slug`, `_describe`,
  `_db`, `_ask`, `_ratings`, and `src/data`, `src/fetched`, `src/format`, `src/mode`,
  `src/title` on the front side: a pass over all of them asking which belongs where.
  `lm-tools` is the ultra-generic bank, `mf-tools` what it would make no sense for Le Monde
  to own, and the rest stays here. A piece earns the climb by having proven itself a step
  below, so this is a pass to make once the shapes have stopped moving — not before.
- **The dev-only components still cost the production bundle 5470 bytes of
  `preact/compat`**, measured 2026-12-06 off esbuild's metafile. The gate works on the
  components themselves — `TagEditor` and `PostRecords` are 23 and 25 bytes of retained
  `clss` call — but `Select` pulls `preact/compat` in and it patches preact's `options` at
  module level, so it is a side effect and will not shake out. Their CSS ships too:
  `mf-select`, `tag-editor` and `post-records` are all in `dist/index.css`. A dynamic
  import would remove both halves.
- **One design system across several sites.** The token layer, the theme in five colors and
  the five font slots are meant to carry over to the other small sites to come, where only
  the colors and the fonts change. Part of that already happened — the generic dress is
  `@mxfb/tools/styles/@mfui` and this site reads it — and whether the rest becomes shared
  code or just the same conventions rewritten each time is open.
- **Nothing here is played off a local file, and nothing is expected to be.** Every source
  in the archive is an embed, so `FileSource` and the player that would read it are a shape
  the data has never taken. Which settles several questions by removing them: no cover image
  on a stored file, no end-to-end run of the file player, no second embed host — this blog
  stays on YouTube, and what `Embed` should render belongs to `Embed` now that it lives in
  `mf-tools`.
- **Postponed on purpose:** `/venue`, `/album`, and anything else that would need a shape
  the data does not have.

[lcgft]: https://id.loc.gov/authorities/genreForms.html
[discogs]: https://support.discogs.com/hc/articles/360005055213-Database-Guidelines-9-Genres-Styles
[mbgenres]: https://musicbrainz.org/genres
[allmusic]: https://www.allmusic.com/moods
[circumplex]: https://en.wikipedia.org/wiki/Emotion_classification#Circumplex_model
[gems]: https://en.wikipedia.org/wiki/Music_and_emotion
[genome]: https://en.wikipedia.org/wiki/Music_Genome_Project
