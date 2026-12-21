import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'pat',
  title: 'Pat',
  license: 'MIT',
  packageRepo: 'https://github.com/Start9-Community/pat-startos',
  upstreamRepo: 'https://github.com/la5nta/pat',
  marketingUrl: 'https://getpat.io',
  donationUrl: 'https://liberapay.com/la5nta',
  description: { short, long },
  // main: Pat's data (config.json, mailbox, forms, logs).
  // startos: the package's own store.json, mounted by nothing.
  volumes: ['main', 'startos'],
  images: {
    pat: {
      source: { dockerTag: 'la5nta/pat:1.1.0' },
      arch: ['x86_64', 'aarch64'],
    },
    // The password proxy in front of Pat, and the ownership fix for the main
    // volume (Pat's image is built from scratch and has no shell or chown).
    caddy: {
      source: { dockerTag: 'caddy:2.11.9-alpine' },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
