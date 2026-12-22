import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { NextConfig } from 'next'
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants'

/** A fingerprint of all paintings. The address of every art file carries it, so browsers can keep them for good */
function fingerprint(dir: string) {
  const h = createHash('sha1'), walk = (d: string) => { for (const e of readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1)) e.isDirectory() ? walk(join(d, e.name)) : h.update(e.name).update(readFileSync(join(d, e.name))) }
  if (existsSync(dir)) walk(dir); return h.digest('hex').slice(0, 10)
}

export default (phase: string): NextConfig => ({
  poweredByHeader: false,
  devIndicators: false, // the badge would sit in every check picture
  env: { ART: fingerprint(join(process.cwd(), 'public/art')) },
  headers: async () => [{ source: '/art/:path*', has: [{ type: 'query', key: 'v' }], headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }],
  // Addresses of the site before this one. The old résumé leads to the plain version until there is a new one
  redirects: async () => [{ source: '/Abdelaziz-Brahmi-Resume.pdf', destination: '/catalogue', permanent: false }, { source: '/share.png', destination: '/share.jpg', permanent: false }],
  // `next dev` writes an AGENTS.md into the project unless both of these are off. A build still warns about security holes in Next.js.
  agentRules: false,
  experimental: { agentUpgrade: phase === PHASE_DEVELOPMENT_SERVER ? false : 'security' },
})
