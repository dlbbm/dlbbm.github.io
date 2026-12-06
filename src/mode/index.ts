/**
 * Whether this bundle was built for development — the gate anything dev-only reads.
 *
 * It is also the global unlock a `?preview` query once was: in a development bundle a
 * scheduled post reads as any other, everywhere, and `/pending` is only the place that
 * lists them apart.
 *
 * `DLBBM_MODE` is an esbuild `define`, read once at build time and inlined as a string
 * literal, not a runtime env var: a `dev`-only branch is dead code the minifier drops from
 * the production bundle rather than a flag a reader in devtools could flip.
 */

export const dev: boolean = process.env.DLBBM_MODE !== 'production'
