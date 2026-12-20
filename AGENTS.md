# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

- Don't replace the Caddy proxy with `proxy.auth` on the `ui` binding, and don't drop
  `--addr 127.0.0.1:8081` from Pat's command: other services on the server reach the container
  directly, past the StartOS proxy, and Pat would send mail under the user's callsign for them.
- Run nothing but `/bin/pat` in `pat-sub`: upstream's image is `FROM scratch`, with no shell or
  coreutils. Shell work goes in `caddy-sub`, which mounts the same volume at the same path.
- Mount the `startos` volume in no subcontainer: it holds the proxy's password hash, which Pat
  must not be able to rewrite.
