#!/bin/bash
# registry.sh: the OFFLINE FALLBACK for the @hey-jairus core: a local Verdaccio on http://127.0.0.1:4873.
# The core's one registry is GitHub Packages; use this only to work without it (no network, no token,
# or fast local snapshots). Consumers opt in with JAIRUS_REGISTRY_URL=http://127.0.0.1:4873/.
# Usage: ./scripts/registry.sh          start in the foreground (Ctrl+C to stop)
#        ./scripts/registry.sh --check  exit 0 if it is already answering
# Publish the core to it from jairus-packages: JAIRUS_REGISTRY_URL=http://127.0.0.1:4873/ pnpm registry:publish
set -e
WORKSPACE_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
URL="http://127.0.0.1:4873"
if [[ "$1" == "--check" ]]; then
  curl -fsS "$URL/-/ping" >/dev/null && echo "registry up: $URL" && exit 0
  echo "registry down: start it with ./scripts/registry.sh" >&2; exit 1
fi
cd "$WORKSPACE_ROOT/registry"
exec npx --yes verdaccio@6.1.6 --config ./config.yaml
