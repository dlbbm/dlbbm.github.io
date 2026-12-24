# De la bien bonne musique

A music blog: a database of posts kept in text files, commands to manage it, and a site built from it. A post presents one recording of one song, with something to listen to.

- **Conventions**, for the code and for names and places: [`CLAUDE.md`](./CLAUDE.md)
- **What is left to do**: [`ROADMAP.md`](./ROADMAP.md)
- **Ideas for future posts**: [`IDEAS.md`](./IDEAS.md)
- **Notes on genres and moods**, set aside for another project: [`TAGGING.md`](./TAGGING.md)

## Run it

```sh
npm install
npm start
```

The site is served on `http://localhost:3000`, or on the port given by `PORT`, and rebuilds at each change to the code. After changing the data, run `npm run build:data`.

| script | |
| --- | --- |
| `npm run build` | build the whole site into `dist/` |
| `npm run typecheck` | typecheck the scripts and `src/` |
| `npm run deploy` | build and put the site online |

## Write a post

```sh
npm run post
```

It asks its questions one by one, offers the ideas noted in `IDEAS.md`, then offers to check the names on MusicBrainz. Commit the changes in `data/` afterwards.

| script | |
| --- | --- |
| `npm run post:edit`, `post:delete` | change or remove a post |
| `npm run post:names-lookup` | check the names of posts on MusicBrainz |
| `npm run idea`, `idea:delete` | note an idea, or cross some out |
| `npm run song:edit` | change a song |
| `npm run song:merge`, `artist:merge` | join two songs, or two artists, into one |
| `npm run list` | show what the database holds; `list:posts`, `list:artists`… for one kind |

Most take an id after `--`, as in `npm run post:edit -- <postId>`. Without one, they ask.

## Keep the data clean

| script | |
| --- | --- |
| `npm run data:check` | look for missing references, unused records and duplicates |
| `npm run data:merge-duplicates` | go through the possible duplicates, one pair at a time |
| `npm run data:places` | list venues and cities, and rename one everywhere |

**Nothing is ever corrected automatically.** Names and titles come from posts typed by hand over the years, so each change is asked. The answers are kept in `reviewed-duplicate-pairs.ndjson` and `reviewed-places.ndjson`, so that a question is not asked twice. Delete a line there to be asked again.

## Put it online

`npm run deploy` builds the site and pushes it to the `production` branch, which GitHub Pages serves. Everything must be committed and pushed first. It asks for confirmation, and does not touch your current branch.

## Concepts

### The database

`data/` holds one file per kind of record, one JSON record per line. It can be edited by hand.

| file | |
| --- | --- |
| `songs.ndjson` | a song as a work: its title, and whose song it is |
| `recordings.ndjson` | one version of a song: who plays it, when, where, and where to hear it |
| `artists.ndjson` | a name music is released under |
| `posts.ndjson` | the publication of a recording: its date and its text |
| `slugs.ndjson` | the name of each artist in URLs |
| `about.json` | the text of the About page |

**A song and its recordings are separate**, so that several versions can share one song. A cover is a recording by someone else than the song's original artist. The types follow schema.org, and are described in `shared/types/index.ts`.

**A slug never changes**, even when the artist is renamed, so links keep working. If an artist added by hand has none, `build:data` offers to create it.

### From the data to the site

The build does the work, and the browser only displays:

1. **`build:data`** joins the records and writes ready-to-use JSON files into `dist/data/`;
2. **`build:src`** builds the Preact app;
3. **`build:shells`** writes one HTML page per URL, with its own title and description, so that a shared link shows a proper preview.

The app loads the whole list of posts once, and cuts it into pages of ten.

### Scheduled and hidden posts

- **A post dated in the future is scheduled**: it appears by itself at that date, without a new deployment. Until then, `/pending` shows it, though no link leads there. Its files are already online, so it is not a secret. In development, scheduled posts show everywhere.
- **A post marked `hidden` is never put online.**

### Folders

- **`src/`** is the site, **`scripts/`** the commands, one folder each. They never import from each other.
- **`shared/`** is what both use: the types, the URLs, the titles.
- **`scripts/_*`** are helpers, not commands. `USELESS-NOW-data-import` imported the old blog, and must not be run again.
