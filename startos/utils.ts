// The password proxy (Caddy) that the StartOS interface forwards to. It is the
// only way into Pat's web interface: Pat itself listens on loopback.
export const uiPort = 8080

// Pat's own web server. Loopback only, so nothing outside this service, other
// services on the server included, can reach it without the password.
export const patPort = 8081

// Winlink telnet peer-to-peer listener. Pat binds it (dual-stack) only while
// telnet listening is enabled in Pat's settings.
export const p2pPort = 8774

// Username for the password proxy. The password comes from Set Password.
export const uiUsername = 'admin'

// Pat runs as nobody:nogroup (65534), as upstream's image declares.
export const patUid = 65534

// Pat keeps its config, mailbox, forms and logs under $XDG_*_HOME/pat. The
// image sets every XDG home to /app, so the main volume is mounted at /app/pat.
export const patHome = '/app'
export const patDataMountpoint = '/app/pat'

// The Caddyfile the proxy daemon runs, written into its own subcontainer.
export const caddyfilePath = '/etc/caddy/Caddyfile'

/**
 * Caddy configuration for the password proxy. Without a hash it refuses every
 * request; the critical Set Password task keeps the service from starting in
 * that state anyway.
 */
export function caddyfile(passwordHash: string | null | undefined): string {
  const global = `{
\tadmin off
\tpersist_config off
\tauto_https off
}
`
  if (!passwordHash) {
    return `${global}
:${uiPort} {
\trespond "Run the Set Password action in StartOS first." 503
}
`
  }
  return `${global}
:${uiPort} {
\tbasic_auth bcrypt Pat {
\t\t${uiUsername} ${passwordHash}
\t}
\treverse_proxy 127.0.0.1:${patPort}
}
`
}
