# dlbbm — conventions

Refines the [workspace conventions](../../CLAUDE.md) — the perimeter, the coding style,
the token layer and the theme rules are there and hold here. What the project is, how it
is run and what is left to do are in [`README.md`](./README.md).

## The theme is declared once

This site owns its colors and its fonts and nothing else of the design system. The theme
variables and the five `--ff-*` slots are declared in a single stylesheet, loaded once at
the root, and no component redefines them.

**The list of color roles is closed, and it is `@mfui`'s.** `mf-tools`'
[`styles/@mfui/themes/light`](../../mf-tools/src/styles/@mfui/themes/light/index.scss) is
the reference, this site restates the same roles with its own values, and the only thing
it adds is the three colors of the mark, which answer to no role. A role the sheet does
not read does not get declared, and a component that needs a ground the list has no name
for is a reason to discuss the list, not to invent a variable beside it. There is no
sub-scope mechanism — `.accented` and `.inverted` are not built, here or in `lm-tools`.

## Style lives in CSS, never in the markup

**The token layer's utility classes stay out of the JSX.** A component's markup carries
its own BEM classes, the ones `clss` builds, and nothing else; the styling sits in a
`styles.css` next to it, imported by the component. `.size-6 .fw-900` beside `logo__word`
would be two systems describing one element, and the one in the markup is the one a
stylesheet cannot override.

Nothing is lost by it: `--fs-N`, `--lh-N` and `--gap-N` are variables, so CSS says
everything the classes say. The one thing `.size-N` does on top is set `--fs-current` and
`--lh-current-px` — restate those by hand in the rare place that needs the rhythm unit.

So **no component spells out a color, a font family or a pixel size**, in its markup or
in its stylesheet: it reads a variable. A literal is the one thing that cannot be
re-themed, and re-theming is the whole point of this layer.

**Vertical rhythm is `gap` on the container**, never a margin on the child. The parent
owns the spacing, margins never collapse, and there is no first-or-last exception to
write.

## dlbbm is the pilot, and one section of a larger site

Treat the interface as if this blog were the `dlbbm` section of something much wider,
each section deployed on its own as a standalone site at its own URL. Nothing in the code
says so today, and nothing should be built for it now; it is why the colors and the fonts
are the only things meant to vary, and why a layout decision that could only ever work
for a music blog is worth a second look.

Pilot, too: the small sites to come share this whole interface layer and vary only their
colors and their fonts. So a decision taken here is taken for them, which is the reason
to write a component so it would survive being handed another theme, and the reason a
piece that proves itself here is a candidate for `mf-tools` rather than a local fixture.

## Artist names

**A name is the one the act uses, and the standard to follow is the English one, never
the French.** There is no industry rule to apply here, only each band's own usage, which
is why every name was read one by one against MusicBrainz rather than swept: a blind
substitution eats `The Beatles`, which keeps its article in both languages.

**MusicBrainz is the reference and not the authority.** It answers on spelling —
`Sébastien Tellier`, `Death in Vegas`, `OutKast` — and it is wrong about typographic
styling, which this data refuses: `SALEM`, `LORN`, `DARKSIDE`, `alt‐J` and `halina heron`
are set like any other name, and `and the` is written `& The`. A name it has no entry for
can still be wrong, so an absent answer is not a verdict.

**`post:names-lookup` is what asks**, one post at a time and live, which is also what a
post written tomorrow goes through.

## Place names

**A `city` string holds whatever functions as the city name locally**, and where that is a
borough or a district, it is the borough or the district: `Brooklyn, NY`, `Bronx, NY`,
`Hollywood, CA`. The test is whether a US reader would write it on an envelope, which is
why `Manhattan, NY` is not a form — mail to Manhattan is addressed `New York, NY`, so
Madison Square Garden is `New York City, NY`. Granularity is kept where it exists because
it says something: a Brooklyn show in 2013 is not the same fact as a New York one.

**Every US city string ends with its two-letter state** — `Austin, TX`, `Denver, CO` — and
a borough or district stops there rather than naming the city above it:
`Bronx, NY`, never `Bronx, New York City, NY`. When the district is not known, the city
level is the answer and nothing is guessed.

**A city that is its own incorporated place is not folded into its neighbour.**
`Beverly Hills, CA` and `Burbank, CA` are not Los Angeles.

**Outside the US the city level is it.** London boroughs and Paris arrondissements exist
and nobody writes them in this register. The exception is a city where the district *is*
the usage, Tokyo being the one to expect — `Shibuya, Tokyo` the day it turns up.

**Cities are in English**, like everything else written here: `Rome`, not `Roma`;
`Munich`, not `München`. A venue keeps the name on its own sign, in its own language —
`La Cigale`, `Teatro dell'Opera di Roma` — and a leading article belongs to the name only
when the name carries it: `The End` and `The Hospital Club` keep it, a lowercase `the`
picked up from a sentence does not.
