#!/bin/bash
# bootstrap.sh: clone the jairus repositories beside this workspace.
# Idempotent: safe to run multiple times. Only clones missing repos.
#
# Two groups:
#   public       jairus-starter jairus-plugin         anyone can clone them; a failure is an error
#   core (private) jairus-packages jairus-sandbox     need access; without it they are skipped, not an error
#
# URL resolver: env vars → workspace.local.json → this workspace's own origin.
# The env var is JAIRUS_ plus the repo name in capitals with - as _, e.g. JAIRUS_JAIRUS_PACKAGES.
# From the origin, only the repository name changes: same host, owner and protocol (HTTPS or SSH) as
# the workspace was cloned with, so no file here names an account.
# Exits 1 when a public repo could not be cloned or has no URL.

set -e

WORKSPACE_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WORKSPACE_LOCAL="$WORKSPACE_ROOT/workspace.local.json"

# Repo lists (space-separated for bash 3.2 compatibility)
PUBLIC_REPOS="jairus-starter jairus-plugin"
CORE_REPOS="jairus-packages jairus-sandbox"
FAILED=0
SKIPPED=""

# JAIRUS_<REPO>: tr, not \${repo^^}, which needs bash 4
env_name() {
  echo "JAIRUS_$1" | tr '[:lower:]-' '[:upper:]_'
}

resolve_url() {
  local repo=$1
  local env_var
  env_var=$(env_name "$repo")

  # 1. Check environment variable
  local env_val="${!env_var:-}"
  if [[ -n "$env_val" ]]; then
    echo "$env_val"
    return 0
  fi

  # 2. Check workspace.local.json
  if [[ -f "$WORKSPACE_LOCAL" ]]; then
    local json_url
    json_url=$(grep -o "\"$repo\": *\"[^\"]*\"" "$WORKSPACE_LOCAL" | head -1 | cut -d'"' -f4)
    if [[ -n "$json_url" ]]; then
      echo "$json_url"
      return 0
    fi
  fi

  # 3. This workspace's origin with the repository name swapped
  local origin
  if origin=$(git -C "$WORKSPACE_ROOT" remote get-url origin 2>/dev/null) && [[ "$origin" == *jairus-workspace* ]]; then
    echo "${origin/jairus-workspace/$repo}"
    return 0
  fi

  return 1
}

# clone <repo> <public|core>
clone() {
  local repo=$1 group=$2
  local repo_path="$WORKSPACE_ROOT/$repo"

  if [[ -d "$repo_path/.git" ]]; then
    echo "✅ $repo: already cloned"
    return 0
  fi
  if [[ -d "$repo_path" ]]; then
    echo "⚠️  $repo: folder exists but is not a git repo. Remove it first: rm -rf $repo_path"
    FAILED=1
    return 0
  fi

  local url
  if ! url=$(resolve_url "$repo"); then
    echo "⚠️  $repo: URL not configured. Set $(env_name "$repo") or add it to workspace.local.json"
    FAILED=1
    return 0
  fi

  echo "📦 $repo: cloning from $url"
  # No interactive password prompt: a repo you cannot read fails at once instead of hanging.
  local err
  if err=$(GIT_TERMINAL_PROMPT=0 git clone --quiet "$url" "$repo_path" 2>&1); then
    echo "✅ $repo: cloned"
  elif [[ "$group" == "core" ]]; then
    rm -rf "$repo_path"
    echo "⏭️  $repo: skipped (private: needs access, which core developers have)"
    SKIPPED="$SKIPPED $repo"
  else
    echo "❌ $repo: clone failed: $err"
    FAILED=1
  fi
}

echo "🚀 Jairus Workspace Bootstrap"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Workspace root: $WORKSPACE_ROOT"
echo ""

for repo in $PUBLIC_REPOS; do clone "$repo" public; done
for repo in $CORE_REPOS; do clone "$repo" core; done

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
if [[ $FAILED -ne 0 ]]; then
  echo "❌ Bootstrap incomplete: fix the repos marked above and run it again."
  exit 1
fi
echo "✨ Bootstrap complete!"
if [[ -n "$SKIPPED" ]]; then
  echo "   Skipped (no access):$SKIPPED. Everything else works without them: the core installs from"
  echo "   GitHub Packages (see README.md, Getting started)."
fi
echo ""
echo "Next: ./scripts/status.sh"
