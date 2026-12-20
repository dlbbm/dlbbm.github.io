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
- **`src/`** — the Preact app: `index.tsx` mounts it and holds the routes, `index.html` is
  the page `build:shells` fills in once per URL, and `components/`, `data/`, `fetched/`,
  `format/`, `mode/`, `pages/`, `styles/` and `title/` are what it is made of. Nothing
  generated lives here.
- **`dist/`** — everything the site is made of, written by the build and served as is, in
  development as well as in production. Never committed.

## Running it

| Command | What it does |
| --- | --- |
| `npm start` | `start:prepare`, then watches `src` and `shared`, and serves `dist` on port 3000 |
| `npm run start:prepare` | What `start` needs in `dist` before the watchers: `clean:dist`, `build:data`, `build:shells`. Not `build:src` — the bundle is the watcher's |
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

**The objective is publication, as soon as possible.** Work on the blog's features stopped
on 2026-12-20: what is left is what stands between the archive and a live site, and the
blog goes back to being a blog.

| | scope | what to do |
| --- | --- | --- |
| 1 | front | **The loading and failed states**, which no stylesheet has ever matched |
| 2 | `deploy` | **Live.** The first run of a command written and never run — the only one here that pushes |
| 3 | later | A take's `nature`, a scheduled post coming of age in an open tab, the helpers tour |

## What is behind this table

**Tagging — paused 2026-12-20, and taken out of this project.** The qualification of the
407 recordings by genre and on nine bipolar axes was worked out here on 2026-12-06 and
2026-12-07, then set aside to be picked up in another project. The editor, the dev server
that answered it, the `@mfui` dress its fields needed, and the tags and ratings in `data/`
are gone from the code; the reasoning is kept whole in [`TAGGING.md`](./TAGGING.md) —
the genre criteria, the axes, the references, how the editor worked, and the 37 recordings
qualified before the pause as examples.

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
not answer is row 1.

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

## 1. The loading and failed states

`components/WhenLoaded` emits `--loading` and `--failed` on the page's own block, and
nothing in `src/` selects either — so a loading page is an empty `<div>` and a failed read
is the `Notice` on its own. Designing that state was left out of a rename pass rather than
decided against, and it is the one front item both audits left open. The three pages that
also have a `missing` state keep it inside the renderer.

## 2. The first `deploy`

**Written, and it has never run.** It copies `dist/` into a worktree on the `production`
branch, which is what GitHub Pages serves, and it is the only command here that pushes.
`production` holds a single placeholder `index.html` from 13 November, so Pages has a branch
to point at and has never served real content. What a first run asks for beyond pressing
go: Pages pointed at that branch, a read of a handful of shells and their OpenGraph tags as
they actually render, and a look at the 404. `build:shells` writes `/pending` a shell too,
Pages serving files and not routes, so `/post/:id` for a scheduled post still reads as
absent until its date — `/pending` is the only place to read it early.

## 3. Later, in no fixed order

- **A `nature` beside each `derivedFromSongIds` entry** — `medley`, `sample`,
  `arrangement`. Left out on purpose: the count carries the only distinction the front
  makes today, and a work built on exactly one other work shows nothing rather than
  claiming to be a medley. MusicBrainz puts that information on the relationship rather
  than on either record, which is the shape to copy the day it is wanted.
- **A scheduled post coming of age while the tab is open.** None of the 407 is pending
  as of 2026-12-20, the last scheduled one having come out on the 12th, and `posts.json`
  gives the trigger for free: the nearest `publishedOn` ahead of
  now. Schedule one timer at a time, capped at around ten minutes and re-armed on each
  fire, and re-check on `visibilitychange` — a sleeping laptop makes a long timer fire
  late, and `setTimeout` overflows past 24.8 days anyway. When it fires, prepend rather
  than re-slice: a page showing eleven posts until the reader navigates is gentler than a
  post vanishing under their eyes. A client whose clock is behind shows it late, which is
  nobody's problem.
- **A tour of the helpers, to see what climbs.** `scripts/_date`, `_slug`, `_describe`,
  `_db`, `_ask`, and `src/data`, `src/fetched`, `src/format`, `src/mode`,
  `src/title` on the front side: a pass over all of them asking which belongs where.
  `lm-tools` is the ultra-generic bank, `mf-tools` what it would make no sense for Le Monde
  to own, and the rest stays here. A piece earns the climb by having proven itself a step
  below, so this is a pass to make once the shapes have stopped moving — not before.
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
