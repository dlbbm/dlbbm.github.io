# Tagging

**Paused on 2026-12-20, and no longer dlbbm's to carry.** The qualification of the 407
recordings by genre, style and mood was worked out here on 2026-12-06 and 2026-12-07, then
set aside so the blog could go back to being a blog. The thinking is meant to be picked up
again in another project, which is why it is kept whole in this file while everything that
implemented it — the editor, the dev server, the tag data — was taken out of the code. Git
holds the implementation, from commit `5d44ce1` back; this holds the reasoning.

# The shape

**Genre and style are nothing other than tags** — the flat `{ id, name, group }` shape
as built, `group` a plain string with no closed union, read advisory rather than
enforced, the same posture `data:check` takes everywhere else in this data. Nothing stops a
recording from carrying several of either; staying close to one genre is discipline kept at
the point of tagging, not a rule the shape enforces.

A `Tag` was `{ id, name, group }` in `data/tags.ndjson`, a recording carried `tagIds`, and
a rating per axis lived on the recording as `ratings[axisId] = { level, ratedOn }`.

# The nine axes

**Mood was answered on 2026-12-06 with bipolar axes, not a tag group.** Nine of them, kept
as code rather than as a collection in `data/`: `calm-energetic`,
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

| axis | `-2` | `-1` | `1` | `2` |
| --- | --- | --- | --- | --- |
| `calm-energetic` | very calm | calm | energetic | very energetic |
| `dark-bright` | very dark | dark | bright | very bright |
| `easy-tense` | very easy | easy | tense | very tense |
| `present-nostalgic` | very present | present | nostalgic | very nostalgic |
| `sparse-dense` | very sparse | sparse | dense | very dense |
| `acoustic-electronic` | very acoustic | acoustic | electronic | very electronic |
| `polished-raw` | very polished | polished | raw | very raw |
| `repetitive-developing` | very repetitive | repetitive | developing | very developing |
| `conventional-strange` | very conventional | conventional | strange | very strange |

`easy-tense` is Thayer's rotation of the valence/arousal plane, and the last five axes
describe the record rather than the feeling.

# Genres

**Settled 2026-12-06.** Eight rows below, each with a positive, audible criterion, plus the
rules that place a record in one. A ninth genre, `Raga`, was minted on 2026-12-07 while
tagging Charanjit Singh, and its criterion was never written. There was no closed list
settled in advance: the vocabulary was read off what the archive needed as the tagging
happened, which is why the rows arrived one at a time.

## The rules

**A criterion is positive and audible.** What a row holds is stated in terms of what the
record *is* — its song form, its instrumentation, where its weight sits — never in terms
of what it is not. A row defined as « everything that fits nowhere else » is a drawer, and
a drawer tells you nothing about where the next record goes.

**A criterion is never contextual.** A label, a budget, a scene, a nationality or an era
is not a sound. This is why there is no `Indie Rock` and no `Indie Pop`: « indie » names a
distribution fact. Strip the word from Indie Rock and what is left is Rock, so nothing is
lost by folding it in.

`New Wave` is refused on the same ground, and it is the clearest case of it. The acts it
covers share a moment — roughly 1978 to 1984 — and a posture toward punk, not a texture:
Talking Heads, The Police, Devo, Depeche Mode, Duran Duran, Joy Division and Taxi Girl
have no criterion in common. The term was pushed by labels to sell punk-adjacent bands to
radio stations that would not touch the word punk, which is commercial positioning rather
than a sound. Nothing is misfiled without it, so it decomposes like « variété française »
— a genre reached by criterion, plus an era, plus a scene once those groups exist.

**Name the result, never the means that usually produces it, nor a property it merely
usually has.** A sharper form of the rule above, and the one this file has broken most
often: `Folk` once named who was holding the instrument, `Electronic` once named the gear,
`Rock` once named which instruments and then, correcting that, named saturation — which
most rock has and post-punk does not. Each described the usual way of delivering a sound
rather than the sound, and each let a record in, or kept it out, for a reason nobody can
hear.

**A criterion is never an intention.** « No mainstream ambition » is unobservable, and
success falsifies it — a bedroom upload that goes to number one has not changed genre.
Where that reading is tempting, the thing actually being heard is production and address:
what mainstream pop smooths away, and whom the record speaks to.

**A genre belongs to a recording, not to an artist.** Tags attach to the recording a post
carries, so a catalog never overrides the record in front of you. Brel orchestrated and
Brel with a guitar are two answers, both correct, and an act whose work spans two rows is
the normal case rather than something to reconcile: Polo & Pan are `Pop` on *Canopée* and
`Electronic` on *Dragon Pom Z*.

**The center of gravity places a record between the families.** A song carried by a vocal
melody over a verse/chorus architecture belongs to the pop family; one carried by its
groove, its riff or its texture belongs to the rock family. The test holds whatever the
instruments are, which is what keeps an acoustic guitar out of the decision.

**Rows nest, and the most specific fit is the answer.** Where two criteria are both fully
met and one is the general case of the other, the specific row is tagged and the general
one is not: `Pop` is the general case of `Rock` and of `Alt-Pop`, so a melody-first rock
single is `Rock` alone and never `Pop` with `Rock`. Containment need not be strict for
this to apply — a groove-led instrumental meets `Rock` without meeting `Pop` at all, which
changes nothing about which row wins where both do fit.

**A row earns its place by what its deletion would cost.** If deleting it forces a
record to be *misfiled*, it stays. If deleting it merely means filing a record as an odd
instance of its parent, it goes.

**Two rows only when the two criteria are orthogonal** — measuring different things — and
each is independently and fully met. Nested criteria are settled by specificity above, and
two rows are never the answer because neither fits: that is one row, by stretch, and the
stretch is worth noting.

## Pop

Melody first, maximum legibility, broad address. The vocal sits at the front, the refrain
returns on a schedule, the arrangement decides everything and withholds nothing.

**The general case of `Rock` and of `Alt-Pop`**, so by the specificity rule it is tagged
only where neither of those is the better answer. What that leaves is mainstream pop
outside the rock idiom — a smaller row than the criterion sounds, and correctly so.

**Undated, deliberately.** The row holds Adamo's strings and Rihanna's programming, and
the distance between them is forty-five years of production technology, not a difference
in criterion — the same way Rock holds Chuck Berry and Queens of the Stone Age. Dating it
at the Beatles would say « same criterion, different decade, different row », which the
rules above forbid. The case for that boundary is about authorship and market anyway — a
self-contained group writing its own material for a youth industry — and it does not
survive Trenet, who was doing the first half of it in the late thirties.

Adamo's *Tombe la neige* is the case, and « variété française » is not a row: strip the
language and the decade and what is left is orchestral mainstream pop. It decomposes
instead — `genre/Pop`, with geography and era once those groups exist.

## Rock

The `Pop` song form carried by percussive attack over an articulated backbeat — struck or
plucked sound with a hard forward transient, nothing legato — and, where the weight leaves
the song altogether, that same attack carrying a groove, a riff, or nothing but itself.

A specialization of `Pop` across most of its range, which is why the overlap between the
two is settled by specificity and not by the dual-tag rule: a melody-first rock single
meets both criteria in full, and the answer is `Rock` alone. Indie Rock is here too, for
the reason further up.

**Attack and drive, never the instruments and never the saturation.** Electric guitar,
bass and drums are how rock has delivered this for seventy years and they are not the
criterion — Hanni El Khatib's *Born Brown* has no electric guitar on it at all, synth and
distortion in its place, and it is `Rock` all the same. **Saturation is not the criterion
either**, which this file got wrong once: post-punk spent its whole project stripping rock
of warmth and staying rock. Television's *Marquee Moon*, Talking Heads' *Psycho Killer*,
Joy Division's *Transmission*, Gang of Four, Wire, early Cure are thin, clean and trebly,
and nobody files them anywhere else. Saturation is one common way to thicken the attack,
and that is all it is.

**What decides is whether that attack is carrying the song.** Patrick Coutin's
*J'ai regardé les filles* is the plain case — a refrain anyone can sing and a hit on any
radio, so `Pop` is fully met, with a guitar driving it, so `Rock` is the more specific
answer. **The register corroborates and never decides**: it is the nearest thing in this
file to an intention, and the rules above forbid those. A polished ballad is not `Rock`
because an electric guitar is audible on it, and a pop record is not `Rock` because it
carries a guitar sample that bears no weight. What a « punk aesthetic » or an « energy »
turns out to name, every time it has come up here, is the attack — a vague word sitting on
an audible criterion.

Skinshape's *Ananda* is the far edge: analog texture with dub and library-music
inflections, often instrumental-leaning, so the weight sits on the groove and `Pop` is not
met at all. `Rock` stands on its own there.

**The seam with `Electronic` is real and not crisp.** Attack and drive put the two rows
next to each other, industrial sitting directly on the join. What separates them is the
backbeat and the riff architecture against sound design as a loop — and some records will
simply be arguable.

## Alt-Pop

The `Pop` song form, keeping what mainstream pop smooths away — a vocal sunk into the mix,
a timbre interesting rather than pleasant, a chorus withheld, dead space left in the
arrangement. The same form declining the legibility, and like `Rock` a specialization of
`Pop` rather than a neighbor of it — though not of `Rock`, which measures what carries a
record where this measures how it addresses you. The two combine, and often do.

Art pop and alt pop are not two rows. Art pop's criterion is compositional ambition, which
is a different axis and often an expensive one — Scott Walker, Kate Bush, Talk Talk, Björk
are major-label and maximalist. It crosses this row rather than sitting under it, and it
needs no row of its own.

The pop song form is the load-bearing half: without it the « alt » traits alone do not get
a record in. Saya Gray's *Lie Down* is the clean case — collage edits and abrupt cuts over
a pop song that is plainly holding the weight. alt-J too: *Breezeblocks* and *Tessellate*
are songs, their guitars textural and picked rather than riff engines. Baxter Dury's
*The Sun* is here by stretch, the talked deadpan vocal leaving less sung melody to hold
the center.

## Folk

Voice and one acoustic instrument whose figure carries the song's whole architecture,
strophic, rather than an arrangement in which that instrument is one layer among several.
Test: strip the production and the song still stands complete, because the performance is
the song.

Not instrumentation: « has an acoustic guitar » would take half the archive and decide
nothing. **And not who is playing** — whether the singer holds the instrument is a
personnel fact, which the rules above disqualify as surely as a label or a budget.

Beck's *Round the Bend* is the case: the cycling guitar figure is the entire frame, and
Godrich's reverb and Campbell's strings sit on top of something that survives without
them. Alt-Pop fails on it — no chorus, no hook on a schedule, barely any harmonic
movement — and failing on song form is failing on the half that matters.

Brassens is here completely, voice and his guitar over Pierre Nicolas' double bass. Brel
and Ferré mostly are not, Rauber's orchestrations and Corti's accordion being constitutive
rather than applied — *Amsterdam* does not survive being stripped. Mostly is not never,
though, and that is the per-recording rule at work: the cabaret years before the
orchestras were guitar and voice.

## Chanson

The lyric is the content and the music is its setting. Text-primacy, the singer as a
*diseur*.

**The test is the text's primacy, never its merit.** Not whether the words are good —
whether they are carrying the record, the music serving them rather than standing beside
them. That is a structural judgement and it crosses a language barrier, where an aesthetic
one does not: *Famous Blue Raincoat* is audibly a text being delivered and *Like a Rolling
Stone* is audibly a band playing, with nobody's poetry adjudicated either way.

A relationship between words and music, and not a nationality — which is why the row is
not reserved to French, tempting as that is. Narrowing a criterion to what one listener
judges best would describe the listener and not the music, systematically and invisibly.
`Rating` is where a point of view belongs, and it says as much in its own documentation.

Brel, Brassens and Ferré are the core of it. Cohen is as strong a case as any of them, a
published poet a decade before his first record and the music an explicit setting; he
recorded *The Partisan* half in French, so the lineage is not even indirect. Waits splits
at *Swordfishtrombones* — the piano years are text-primary, and after it the sound becomes
the content. Dylan splits hardest, the Nobel settling nothing since primacy is not merit:
the acoustic narrative songs are here, often with `Folk` beside them, while the 1965
electric records are `Rock`.

Adamo is not here, which is the second and independent reason *Tombe la neige* is `Pop`
alone — « tombe la neige, tu ne viendras pas ce soir » is a mood, not a text — though
another Adamo recording may well earn it. Trenet earns it alongside `Pop`.

## Electronic

The synthesized sound design and the groove carry the record: the track is the subject,
rather than a song delivered by electronic means.

**A sibling of `Pop` and not a layer beneath it.** Read as a means — « made with
synthesizers and a sequencer » — it would hold almost every pop record of the last thirty
years, Rihanna included, and partition nothing. So a song-led record is `Pop` or `Alt-Pop`
whatever the gear, and a record led by its sound design is here. Daft Punk is the split
inside one act: *Get Lucky* is `Pop`, *Da Funk* is `Electronic`.

Electronics being audible is not electronics carrying the record, and a pop song with
electronic production under it is not tagged here — the same reason a pop record with a
guitar sample in it is not `Rock`.

Polo & Pan's *Dragon Pom Z* is the case: no lyric, repetitive, built on texture and
groove, where *Canopée* from the same duo is a pop song made of samples. Asia Argento's
*Sexodrome* is the other kind, and it sharpens the test — **a refrain implies a verse**,
something to return from, so a single phrase looped is a vocal used as texture rather than
a song, and the weight is on the groove.

## Classical

A score that precedes and survives any given performance, the performer's work being
interpretation.

An authorship model and not a period, deliberately: periods would cost four or five rows
for a corner of the archive, while this reading holds Pärt and Glass in one. It also cuts
the other way — a string quartet playing Radiohead is not here, and a minimalist piano
piece played through electronics is.

## Experimental

The sound itself — its source, its texture, its degradation — is the subject of the piece,
rather than material for a song or a groove.

**The one row named for a method and not for a sound, and the exception is deliberate.**
The accurate name would be `Noise & Drone`; a row this broad needs a name that reads
instantly, and the criterion above does the work the name does not.

**The gate, because this is the row that leaks.** Strangeness is not a ticket in. A record
with a song form or a groove goes to its family row however strange it sounds — Autechre,
Scott Walker's *The Drift*, the gnarlier Aphex all have architecture. Only « no song, no
groove, sound as subject » lands here, so the row stays small: one that fills up is a
criterion leaking, not music getting weirder.

A video of feedback from miswired pedals, cables touched to disturb the signal, is the
case that justifies the row at all — it has no parent anywhere else, which is a gap rather
than an awkward fit.

## Two rows

**A nested pair is not a two-row case.** `Pop` with `Rock`, or `Pop` with `Alt-Pop`, is
settled by specificity above and resolves to the specific row alone. What follows is the
other kind of overlap: two criteria measuring different things, both of them fully met.

**`Rock` and `Alt-Pop` are not siblings on one axis, so the pair is allowed.** Both
specialize `Pop`, but they measure different things — `Rock` what carries the record,
`Alt-Pop` how it addresses you — so a record can be driven by its attack *and* refuse
pop's legibility. Taxi Girl's *Cherchez le garçon* is the case: the attack and the
mechanical drive are there, and so is the cold thin production and Darc's flat detached
vocal, which is the salient half and the one `Rock` alone would lose. Most of post-punk
and cold wave sits here. Coutin stays `Rock` alone, being entirely legible, and Baxter
Dury stays `Alt-Pop` alone, nothing driving him.

**`Folk` and `Chanson` are orthogonal, and the pair is routine.** One measures texture and
architecture, the other the relationship between words and music, so a recording can meet
both in full. Brassens is the standing case, and the pair is a reminder that two rows is
ordinary bookkeeping rather than a device kept for oddities.

Murcof & Vanessa Wagner, *Statea* and *Mirrored*, are the odd one: `Electronic` and
`Classical`, each fully met and independently. Wagner interprets written scores — Glass,
Pärt, Satie, Riley, *Avril 14th* read as repertoire — and Murcof's processing is what the
records sound like, which is `Electronic` on the weight criterion and not merely on the
gear. The premise is a collaboration across two authorship models, so one tag would hide
what the record is.

If an order is ever needed, the row a record is reached by leads: a genre list is read for
what something sounds like on first contact, so `Electronic` before `Classical`.

# What the references teach

**Even with no closed list to pick from, they teach something.**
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

# The axes that were left for later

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

# The editor

**What was built in dlbbm, under a post and behind `DLBBM_MODE`.** Three `Select`s
first — `Genre`, `Playlist`, and a free `Tags` field reading `<group>/<name>` — searchable,
creatable, multiple. Two sets rather than one: `wanted` moves on `change` so the three
fields agree the instant a chip moves, `stored` is only ever what the server confirmed, and
`update` reconciles on blur. The behaviour is `[['change', 200], ['blur', 0]]` because a
chip's ✖️ focuses nothing, so a removal under `blur` alone never reached the server.

Then the nine axes, one line each: an `Options` from `mf-tools` with the four degrees
labelled off the axis's two poles, and an `irrelevant` checkbox beside it that stores the
`null` level and disables the line; unticking it unrates the axis. That was the shape a
`select-range` in `mf-tools` was first meant to take, and `Options` turned out to be all of
it — the irrelevant state and the stacking of nine lines belong to this editor, not to the
library. Ratings go through `PUT` and `DELETE /api/posts/:postId/ratings/:axisId`, backed by
`scripts/_ratings`, and `data:check` reports an unknown axis or an impossible level.
**Ratings do not go into `dist/data`** — decided by default, revisit if wrong: nothing
renders them, and shipping them would publish personal judgements for no reader.

Prev / random / next sit under the axes, and under the editor the raw records block — one
`<pre>` per stored record, read straight from `data/` by a route of its own, so it owes
nothing to a build. The dev server is not the tag server: `DLBBM_DEV_SERVER`,
`mode.devServerUrl`.

# The data, as examples

What was qualified before the pause, read off `data/` on 2026-12-20: 37 recordings with a
genre, 9 of them rated on all nine axes. `n/a` is the `null` level — the axis judged to say
nothing about the record.

| genre | artist | recording | posted |
| --- | --- | --- | --- |
| Alt-Pop | Baxter Dury | The Sun | 2026-12-12 |
| Alt-Pop | Björk | Human Behaviour | 2017-06-10 |
| Alt-Pop | Saya Gray | LIE DOWN.. | 2026-12-06 |
| Alt-Pop | Smerz | You got time and I got money | 2026-12-04 |
| Alt-Pop | Smerz | You got time and I got money | 2026-12-04 |
| Electronic | Ancient Methods | 2015 Boiler Room Berlin DJ Set | 2017-06-12 |
| Electronic | Asia Argento | Sexodrome | 2018-02-03 |
| Electronic | Joseph Capriati | Solar System | 2017-06-13 |
| Electronic | Paul Ritch | Run Baby Run | 2017-06-14 |
| Electronic | Polo & Pan | Dragon Pom Z | 2018-02-03 |
| Electronic, Alt-Pop | Ghost Culture | Answer | 2017-06-15 |
| Electronic, Classical | Murcof & Vanessa Wagner | Gnossienne No. 3 | 2019-01-31 |
| Electronic, Raga | Charanjit Singh | Raga: Madhuvanti | 2017-06-11 |
| Experimental | owen squared | the cries of a dying god | 2026-12-03 |
| Folk | Beck | Round the Bend | 2019-01-31 |
| Folk | Tiny Tim | Tip-Toe Thru' the Tulips With Me | 2017-06-08 |
| Folk, Chanson | Georges Brassens | El testamento | 2018-02-03 |
| Folk, Chanson | Jeanne Moreau | Où vas‐tu Mathilde ? | 2018-02-03 |
| Folk, Chanson | Tom Waits | Please Wake Me Up | 2017-05-31 |
| Pop | Flavien Berger | Gravité | 2018-02-03 |
| Pop | Jacques Dutronc | Le dragueur des supermarchés | 2018-02-03 |
| Pop | Philippe Katerine | Je vous emmerde | 2018-02-03 |
| Pop | Richard O’Brien | Science Fiction / Double Feature (Reprise) | 2017-06-03 |
| Pop | Salvatore Adamo | Tombe la neige | 2018-02-06 |
| Pop | Vivien Savage | La P’tite Lady | 2018-02-03 |
| Pop, Chanson | Bertrand Belin | Hypernuit | 2017-06-01 |
| Pop, Chanson | Feu! Chatterton | Fou à lier | 2018-02-03 |
| Pop, Chanson | Mathieu Boogaerts | Pourquoi Pas | 2017-06-02 |
| Rock | Courtney Barnett | Pedestrian at Best | 2017-06-06 |
| Rock | Frank Zappa | Why Does It Hurt When I Pee? | 2017-06-09 |
| Rock | Hanni El Khatib | Born Brown | 2018-02-03 |
| Rock | Metallica | The Four Horsemen | 2017-06-05 |
| Rock | Patrick Coutin | J’aime regarder les filles | 2018-02-03 |
| Rock | Rendez-Vous | Distance | 2017-06-07 |
| Rock | Skinshape | Ananda | 2026-12-09 |
| Rock | The Coneheads | Psycho Killer | 2017-06-04 |
| Rock, Alt-Pop | Taxi Girl | Cherchez le garçon | 2018-02-03 |

| artist | recording | `calm-energetic` | `dark-bright` | `easy-tense` | `present-nostalgic` | `sparse-dense` | `acoustic-electronic` | `polished-raw` | `repetitive-developing` | `conventional-strange` |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Baxter Dury | The Sun | -1 | -1 | -1 | +1 | -1 | -1 | +1 | -1 | -1 |
| Björk | Human Behaviour | +1 | +1 | -1 | -1 | +1 | +1 | -1 | -1 | +1 |
| Charanjit Singh | Raga: Madhuvanti | +1 | +1 | +1 | n/a | +1 | +1 | -1 | -1 | +1 |
| Tiny Tim | Tip-Toe Thru' the Tulips With Me | -1 | +1 | -1 | -1 | -1 | -1 | +1 | +1 | +1 |
| Courtney Barnett | Pedestrian at Best | +1 | +1 | +1 | -1 | +1 | -1 | +1 | -1 | -1 |
| Frank Zappa | Why Does It Hurt When I Pee? | +1 | +1 | +1 | -1 | +1 | -1 | +1 | -1 | -1 |
| Metallica | The Four Horsemen | +1 | -1 | +1 | -1 | +1 | -1 | +1 | +1 | -1 |
| Rendez-Vous | Distance | +1 | -1 | +1 | -1 | +1 | -1 | -1 | -1 | -1 |
| The Coneheads | Psycho Killer | +1 | +1 | +1 | -1 | +1 | -1 | +1 | -1 | +1 |

[lcgft]: https://id.loc.gov/authorities/genreForms.html
[discogs]: https://support.discogs.com/hc/articles/360005055213-Database-Guidelines-9-Genres-Styles
[mbgenres]: https://musicbrainz.org/genres
[allmusic]: https://www.allmusic.com/moods
[circumplex]: https://en.wikipedia.org/wiki/Emotion_classification#Circumplex_model
[gems]: https://en.wikipedia.org/wiki/Music_and_emotion
[genome]: https://en.wikipedia.org/wiki/Music_Genome_Project
