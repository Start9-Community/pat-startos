<p align="center">
  <img src="icon.png" alt="Pat Logo" width="21%">
</p>

# Pat on StartOS

> Everything not listed in this document should behave the same as upstream
> Pat. If a feature, setting, or behavior is not mentioned here,
> the upstream documentation is accurate and fully applicable — see the
> Documentation section of `instructions.md` for links.

[Pat](https://github.com/la5nta/pat) is a Winlink client: it sends and receives email over amateur radio, through Winlink's RMS gateways, directly to other stations (P2P), or over the internet to Winlink's servers. This package runs Pat's web interface (`pat http`) on the server behind a password proxy, and reaches the radio through modems and TNCs on the network.

---

## Table of Contents

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

---

## Image and Container Runtime

The package runs two upstream images unmodified, for x86_64 and aarch64, in three steps on every start.

| Subcontainer | Image                   | Runs                                                                                                                             |
| ------------ | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `caddy-sub`  | Caddy (official image)  | First a `chown` oneshot as root, then the `proxy` daemon as `nobody`: Caddy with HTTP basic auth on port 8080, forwarding to Pat |
| `pat-sub`    | `la5nta/pat` (upstream) | The `pat` daemon as `nobody` (uid 65534, as upstream's image declares): `pat http --addr 127.0.0.1:8081`                         |

Upstream's image is built from `scratch`: it holds only the `pat` binary, CA certificates and `/tmp`, with no shell. Anything that needs a shell or coreutils runs in `caddy-sub` instead, which mounts the same volume at the same path.

`--addr` on the command line beats both `PAT_HTTPADDR` and `http_addr` in `config.json`, so Pat listens on loopback only whatever its settings page says. Pat's **Restart Now** button reloads Pat inside the same process and keeps that address.

## Volume and Data Layout

Two volumes. Pat's data has its own; the package's credential lives on a second one that no subcontainer mounts.

| Volume    | Mounted at                                 | Holds                                                                                                                                               |
| --------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `main`    | `/app/pat` in `pat-sub` and in `caddy-sub` | Everything Pat writes: `config.json`, `mailbox/` (`in`, `out`, `sent`, `archive`), `Standard_Forms/`, `pat.log`, `eventlog.json`, Pat's cache files |
| `startos` | not mounted                                | `store.json`: the bcrypt hash of the web interface password                                                                                         |

Upstream's image sets `XDG_CONFIG_HOME`, `XDG_DATA_HOME` and `XDG_STATE_HOME` to `/app`, so Pat's config and data both land in `/app/pat`; the package sets the same three variables explicitly. The `chown` oneshot sets `/app/pat` to `65534:65534` recursively on every start, which covers a fresh volume and a restored one. There is no database: the mailbox is plain files, one per message.

## File Models

The package models one file, its own `store.json`. It does not model or write Pat's `config.json`: Pat creates it with its own defaults on first start, and its settings page is the only thing that edits it.

- **`store.json`** (volume `startos`, JSON). Seeded empty at install. Written only by **Set Password**, which stores the bcrypt hash Caddy produced (the password itself is never stored). `main` reads it reactively, so a new hash restarts the service. A hand edit survives, and a removed hash raises the critical task again.
- **Caddyfile** (`/etc/caddy/Caddyfile` in `caddy-sub`, no model). Generated from `store.json` on every start, never persisted: global `admin off`, `persist_config off`, `auto_https off`, and one site on `:8080` with `basic_auth` (user `admin`) and `reverse_proxy 127.0.0.1:8081`. With no hash, it answers every request with 503 instead.
- **Environment.** `XDG_CONFIG_HOME`/`XDG_DATA_HOME`/`XDG_STATE_HOME=/app` for Pat. Caddy's own XDG homes point at `/tmp`, since it stores no certificates or config.

## Dependencies

None. Pat needs no other StartOS service. Modems, TNCs and rig control run on other machines on the network; see [Network Access and Interfaces](#network-access-and-interfaces).

## Network Access and Interfaces

Two interfaces. The web interface reaches Pat only through the password proxy.

| Interface id | Name          | Type  | Port | Protocol                                  | Purpose                                                                                |
| ------------ | ------------- | ----- | ---- | ----------------------------------------- | -------------------------------------------------------------------------------------- |
| `ui`         | Web Interface | `ui`  | 8080 | HTTP, StartOS HTTP proxy, no `proxy.auth` | Caddy: basic auth (user `admin`), then Pat's web interface and API, websocket included |
| `p2p`        | Telnet P2P    | `p2p` | 8774 | raw TCP, `secure: { ssl: false }`         | Winlink telnet P2P listener, plaintext by design                                       |

The password is checked by Caddy inside the service, not by the StartOS proxy, so it also covers other services on the server, which can reach the container's port 8080 directly. Pat itself listens on `127.0.0.1:8081`, which nothing outside the service can reach.

The `p2p` port answers only while **Listen for inbound P2P traffic** is ticked under **Telnet** in Pat's settings, with the default listen address `:8774` (dual-stack). Winlink telnet P2P is unencrypted by design and logs in with a challenge-response on the Winlink password; it carries no password check of the package's own.

Outbound, Pat connects over TCP to whatever its settings name: Winlink's CMS (`cms.winlink.org:8772`) for telnet, an AGWPE server such as Direwolf, an ARDOP or VARA modem, a PTB bridge, `rigctld` for Hamlib rig control, `gpsd`. Each default in Pat's settings is a `localhost` address, which on StartOS is the service's own container: point them at the machine that runs the modem. Pat also reaches Winlink's web API (account checks, password recovery) and downloads the Winlink standard forms.

## Installation and First-Run Flow

Install raises a critical task for **Set Password**, and the service cannot start until it has run. After that, Pat's own first-run flow applies unchanged: with no callsign in `config.json`, Pat starts anyway (it logs `Missing mycall`) and its web interface sends the browser to the settings page, where the callsign and the 6-character Maidenhead locator are required.

## Actions

One action.

- **Set Password** (`set-password`; named **Reset Password** once a password exists). Run it at install (required), when the password is lost, or when someone should lose access. Generates a 32-character password, has Caddy hash it with bcrypt (the password goes in on stdin, in a temporary Caddy subcontainer), stores the hash and returns the username `admin` with the password. The password is not stored and cannot be shown again. Takes a few seconds. A new hash restarts the service (Pat included, which drops a radio session in progress). Destructive on repeat: each run invalidates the previous password, and the action warns about this before running.

## Tasks

One task.

- **Set Password**, `critical`. Raised while `store.json` has no password hash. Blocks the service from starting, since the proxy would admit nobody. Cleared by running **Set Password**. It returns only if the hash is removed from `store.json` by hand.

## Health Checks

Two checks, both a port-listening probe.

- **Pat** (`pat`): Pat listens on `127.0.0.1:8081`. 30-second grace period. A failure after that means Pat exited: its log (in the service logs, and `pat.log` on the volume) names why. A `config.json` Pat cannot parse is the likely cause after a hand edit. A missing callsign does **not** fail it.
- **Web Interface** (`proxy`): Caddy listens on port 8080. Starts only after the Pat check passes. A failure means Caddy could not load its generated config; the service logs show Caddy's error.

Neither check shows whether a radio, modem or Winlink is reachable. Pat reports that itself when it connects.

## Backups and Restore

Both volumes are copied wholesale (`ofVolumes('main', 'startos')`). A restore brings back the mailbox, Pat's settings (callsign, locator, Winlink password, transports, connect aliases, schedule), downloaded forms and the web interface password hash, so the old password keeps working. Nothing needs rebuilding; the `chown` oneshot fixes ownership on the first start after the restore.

## Limitations and Differences

1. **No login in Pat; the password is the package's.** Upstream's web interface has none, so Caddy asks for one. Anyone with that password can read the mailbox and send Winlink mail under the configured callsign. There is one user, `admin`.
2. **Only network-attached radio hardware.** The container has no serial ports, sound devices or kernel AX.25 stack: the Linux AX.25 engine, serial TNCs (KISS over serial), PACTOR modems on a serial port, and Hamlib or GPS devices plugged into the server do not work. Everything Pat reaches over TCP does: AGWPE (Direwolf, QtSoundModem), ARDOP, VARA HF/FM, PTB, `rigctld`, `gpsd`, telnet.
3. **`localhost` in Pat's settings means the container.** The defaults (`localhost:8000` for AGWPE, `localhost:8515` for ARDOP, and so on) point at nothing; set each to the address of the machine running the modem.
4. **Pat's HTTP listen address is fixed.** It is pinned to `127.0.0.1:8081` on the command line; changing `http_addr` in `config.json` has no effect.
5. **Prehook scripts and local executables are unavailable.** The image has no shell, so `connect` prehooks and a local VOACAP binary for propagation prediction cannot run.
6. **Telnet P2P is plaintext.** As in upstream, and as amateur radio rules expect. Only the login is a challenge-response.

---

## Quick Reference for AI Consumers

```yaml
package_id: pat
image: la5nta/pat
architectures: [x86_64, aarch64]
subcontainers:
  - pat-sub # Pat (la5nta/pat), daemon "pat"
  - caddy-sub # Caddy, oneshot "chown" and daemon "proxy"
volumes:
  main: /app/pat
  startos: none (not mounted)
file_models:
  - store.json # volume startos
startos_managed_env_vars:
  - XDG_CONFIG_HOME
  - XDG_DATA_HOME
  - XDG_STATE_HOME
dependencies: none
interfaces:
  ui: { type: ui, port: 8080 }
  p2p: { type: p2p, port: 8774 }
actions:
  - set-password
tasks:
  - { action: set-password, severity: critical }
health_checks:
  - pat
  - proxy
```
