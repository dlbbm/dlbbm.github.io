# dlbbm — conventions

This file adds to the [workspace's `CLAUDE.md`](../../CLAUDE.md), which applies here in full.

## Styles

- **Colors and fonts are declared once**, in `src/styles/index.css`. The color roles are `@mfui`'s, plus the three colors of the logo.
- **The markup only carries the component's own classes**, built with `clss`. The utility classes of `@design-edito/tools` (`.size-6`, `.fw-900`) stay out of it: a `styles.css` beside the component reads their variables instead.
- **A component never writes a color, a font or a size in pixels**: it reads a variable.
- **Vertical spacing is a `gap` on the container**, never a margin on the child.

**Other sites will reuse this interface with their own colors and fonts**, and this blog may become one section of a larger site. Build nothing for that now, but avoid a layout that only works for a music blog. A component that proves itself here can move to mf-tools.

## Artist names

- **Use the name the artist uses, in its English form**, never the French one.
- **Check names one by one, never by bulk replacement**: `The Beatles` keeps its article. `npm run post:names-lookup` asks MusicBrainz, one post at a time.
- **MusicBrainz is right about spelling** (`Sébastien Tellier`, `OutKast`), **not about styling**: `SALEM`, `DARKSIDE`, `alt‐J` and `halina heron` are written like any other name, and `and the` becomes `& The`.
- **A name MusicBrainz does not know can still be wrong.**

## Place names

- **`city` is the name used locally**, in English: `Rome`, `Munich`.
- **In the US, add the state**: `Austin, TX`. A borough or district replaces the city when an American would write it on an envelope: `Brooklyn, NY`, `Hollywood, CA`, but `New York City, NY` for Manhattan. Never both: not `Bronx, New York City, NY`.
- **A district that is not known is not guessed**: write the city.
- **A separate city keeps its name**: `Beverly Hills, CA` and `Burbank, CA` are not Los Angeles.
- **Elsewhere, write the city only**, without its boroughs or arrondissements. The exception is a city where the district is the usage: `Shibuya, Tokyo`.
- **A venue keeps its own name, in its language**: `La Cigale`, `Teatro dell'Opera di Roma`. Its article stays only when it is part of the name: `The End`, but not a `the` taken from a sentence.
