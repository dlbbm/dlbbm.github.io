/**
 * Whether this bundle was built for development — the gate anything dev-only reads.
 *
 * It is also the global unlock a `?preview` query once was: in a development bundle a
 * scheduled post reads as any other, everywhere, and `/pending` is only the place that
 * lists them apart.
 *
 * `DLBBM_MODE` is an esbuild `define`, read once at build time and inlined as a string
 * literal, not a runtime env var — a flag no reader in devtools can flip.
 *
 * It does not make a branch disappear, though: esbuild folds the define where it is
 * written, and `dev` below is an ordinary exported constant it does not propagate across
 * modules. So a gate whose *content* must not ship — a dev-only component and everything
 * it imports — writes `process.env.DLBBM_MODE` itself, as `pages/Post` does; this constant
 * is for the branches that cost nothing to carry.
 */

export const dev: boolean = process.env.DLBBM_MODE !== 'production'

/**
 * Where the dev-only tag server answers — `TAGS_SERVER_PORT`'s own default, since the two
 * halves have to agree and neither should be read off the other.
 */
export const tagsServerUrl: string = process.env.DLBBM_TAGS_SERVER ?? 'http://localhost:3001'
