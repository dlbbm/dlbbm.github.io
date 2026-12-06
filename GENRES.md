# Genres

The `genre` tag group, and what each row means. One section per tag, plus the rules that
place a record in one.

Prose for now: a `Tag` carries an `id`, a `name` and a `group` and nothing else, so there
is nowhere in the model to put a line of description. When there is, these sections
collapse into it and this file goes away.

`Chanson` is described here before it exists in [`data/tags.ndjson`](./data/tags.ndjson):
a tag is minted by the editor the first time a record is qualified with it, rather than
written in by hand.

# The rules

**A criterion is positive and audible.** What a row holds is stated in terms of what the
record *is* — its song form, its instrumentation, where its weight sits — never in terms
of what it is not. A row defined as « everything that fits nowhere else » is a drawer, and
a drawer tells you nothing about where the next record goes.

**A criterion is never contextual.** A label, a budget, a scene, a nationality or an era
is not a sound. This is why there is no `Indie Rock` and no `Indie Pop`: « indie » names a
distribution fact. Strip the word from Indie Rock and what is left is Rock, so nothing is
lost by folding it in.

**A criterion is never an intention.** « No mainstream ambition » is unobservable, and
success falsifies it — a bedroom upload that goes to number one has not changed genre.
Where that reading is tempting, the thing actually being heard is production and address:
what mainstream pop smooths away, and whom the record speaks to.

**A genre belongs to a recording, not to an artist.** Tags attach to the recording a post
carries, so a catalog never overrides the record in front of you. Brel orchestrated and
Brel with a guitar are two answers, both correct, and an act whose work spans two rows is
the normal case rather than something to reconcile.

**The center of gravity places a record between the families.** A song carried by a vocal
melody over a verse/chorus architecture belongs to the pop family; one carried by its
groove, its riff or its texture belongs to the rock family. The test holds whatever the
instruments are, which is what keeps an acoustic guitar out of the decision.

**A row earns its place by what its deletion would cost.** If deleting it forces a
record to be *misfiled*, it stays. If deleting it merely means filing a record as an odd
instance of its parent, it goes.

**Two rows only when each criterion is independently and fully met.** Never two because
neither fits — that is one row, by stretch, and the stretch is worth noting. A record that
satisfies nothing and gets tagged twice costs more than one imperfect single choice.

# Rock

Electric guitar, bass and drums, led by its groove and its riffs, in rock's thematic
register. Indie Rock is here rather than beside it, for the reason above.

Skinshape's *Ananda* is the case that shows the boundary: analog texture with dub and
library-music inflections, often instrumental-leaning, so its weight sits on the groove
and not on a song. Groove-led sends it here; it is not Alt-Pop.

# Pop

Melody first, maximum legibility, broad address. The vocal sits at the front, the refrain
returns on a schedule, the arrangement decides everything and withholds nothing. This is
the pole `Alt-Pop` is defined against, which is why it has to be a row of its own rather
than something the other implies.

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

# Alt-Pop

The `Pop` song form, keeping what mainstream pop smooths away — a vocal sunk into the mix,
a timbre interesting rather than pleasant, a chorus withheld, dead space left in the
arrangement. Same form, declining the legibility.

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

# Folk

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

# Chanson

The lyric is the content and the music is its setting. Text-primacy, the singer as a
*diseur* — « literature in music » is the whole of the criterion.

A relationship between words and music, and not a nationality. The archive's instances
will be mostly French and the criterion is not: Waits, Cohen, Nick Cave, Scott Walker
singing Brel are the same relationship in another language.

Brel, Brassens and Ferré are the core of it. Adamo is not, which is the second and
independent reason *Tombe la neige* is `Pop` alone — « tombe la neige, tu ne viendras pas
ce soir » is a mood, not a text — though another Adamo recording may well earn it. Trenet
earns it alongside `Pop`.

# Electronic

Sound produced and shaped by electronic means as a compositional act, not merely recorded
by electronic means.

# Classical

A score that precedes and survives any given performance, the performer's work being
interpretation.

An authorship model and not a period, deliberately: periods would cost four or five rows
for a corner of the archive, while this reading holds Pärt and Glass in one. It also cuts
the other way — a string quartet playing Radiohead is not here, and a minimalist piano
piece played through electronics is.

# Experimental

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

# Two rows

**`Folk` and `Chanson` are orthogonal, and the pair is routine.** One measures texture and
architecture, the other the relationship between words and music, so a recording can meet
both in full. Brassens is the standing case, and the pair is a reminder that two rows is
ordinary bookkeeping rather than a device kept for oddities.

Murcof & Vanessa Wagner, *Statea* and *Mirrored*, are the odd one: `Electronic` and
`Classical`, each fully met and independently. Wagner interprets written scores — Glass,
Pärt, Satie, Riley, *Avril 14th* read as repertoire — and Murcof's processing is what the
records sound like. The premise is a collaboration across two authorship models, so one
tag would hide what the record is.

If an order is ever needed, the row a record is reached by leads: a genre list is read for
what something sounds like on first contact, so `Electronic` before `Classical`.
