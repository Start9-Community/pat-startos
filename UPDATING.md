# Updating the upstream version

"Upstream" is Pat's official Docker image, `la5nta/pat` on Docker Hub, pinned by its release tag. The password proxy uses the official Caddy image, `caddy`, pinned separately; it is a dependency of the package, not the service, and is bumped on its own schedule.

## Determining the upstream version

The pins are the two `dockerTag` values in `startos/manifest/index.ts`.

- Pat: the latest release, `gh release view -R la5nta/pat --json tagName -q .tagName` (tags look like `v1.1.0`). Pat also publishes pre-releases (e.g. `v0.19.2`); skip those.
- Caddy: the latest `X.Y.Z-alpine` tag, `curl -s "https://hub.docker.com/v2/repositories/library/caddy/tags?page_size=50" | jq -r '.results[].name' | grep -E '^[0-9]+\.[0-9]+\.[0-9]+-alpine$' | sort -V | tail -1`.

## Applying the bump

1. Pat: set `images.pat.source.dockerTag` to `la5nta/pat:<version>`, without the `v` (Docker tag `1.1.0` for release `v1.1.0`). Confirm the tag exists and lists both `amd64` and `arm64`: `docker manifest inspect la5nta/pat:<version>`.
2. Read the release notes for changes to what the package relies on: the `http --addr` flag, the `XDG_*` directory layout (`$XDG_CONFIG_HOME/pat`), the `nobody` (65534) user in the image, and the default telnet P2P listen address `:8774`. Pat's Dockerfile is in the upstream repo root.
3. Caddy: set `images.caddy.source.dockerTag` to `caddy:<version>-alpine`. Keep the `-alpine` variant: the `chown` oneshot needs its shell tools. Check that the generated Caddyfile still adapts (`caddy adapt --adapter caddyfile`) and that `caddy hash-password --algorithm bcrypt` still reads the password on stdin.
