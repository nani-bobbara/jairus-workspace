#!/bin/bash
# bootstrap.sh: Clone or verify all four Jairus repos
# Idempotent: safe to run multiple times. Only clones missing repos.
# URL resolver: env vars → workspace.local.json → workspace origin
# The env var is JAIRUS_ plus the repo name in capitals with - as _, e.g. JAIRUS_JAIRUS_PACKAGES.
# Exits 1 when any repo could not be cloned or has no URL.

set -e

WORKSPACE_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WORKSPACE_LOCAL="$WORKSPACE_ROOT/workspace.local.json"

# Repo list (space-separated for bash 3.2 compatibility)
REPOS_LIST="jairus-packages jairus-starter jairus-plugin jairus-sandbox"
FAILED=0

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
    local json_url=$(grep -o "\"$repo\": *\"[^\"]*\"" "$WORKSPACE_LOCAL" | head -1 | cut -d'"' -f4)
    if [[ -n "$json_url" ]]; then
      echo "$json_url"
      return 0
    fi
  fi

  # 3. Try to infer from workspace git origin (GitHub org assumption)
  if git -C "$WORKSPACE_ROOT" remote get-url origin &>/dev/null; then
    local origin=$(git -C "$WORKSPACE_ROOT" remote get-url origin)
    if [[ "$origin" =~ github.com ]]; then
      local org=$(echo "$origin" | sed -E 's|.*[:/]([^/]+)/.*|\1|')
      echo "git@github.com:$org/$repo.git"
      return 0
    fi
  fi

  return 1
}

echo "🚀 Jairus Workspace Bootstrap"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Workspace root: $WORKSPACE_ROOT"
echo ""

# Print resolved URLs before cloning
echo "📋 Resolved URLs:"
for repo in $REPOS_LIST; do
  if url=$(resolve_url "$repo" 2>/dev/null); then
    echo "   $repo: $url"
  else
    echo "   $repo: ⚠️ Not configured"
  fi
done
echo ""

# Clone missing repos
for repo in $REPOS_LIST; do
  repo_path="$WORKSPACE_ROOT/$repo"

  if [[ -d "$repo_path" ]]; then
    if [[ -d "$repo_path/.git" ]]; then
      echo "✅ $repo: Already cloned"
    else
      echo "⚠️  $repo: Folder exists but not a git repo. Remove it first:"
      echo "   rm -rf $repo_path"
      FAILED=1
    fi
  else
    if url=$(resolve_url "$repo" 2>/dev/null); then
      echo "📦 $repo: Cloning from $url"
      if ! git clone "$url" "$repo_path"; then
        echo "❌ $repo: Clone failed"
        FAILED=1
      fi
    else
      echo "⚠️  $repo: URL not configured. Set $(env_name "$repo") or add it to workspace.local.json"
      FAILED=1
    fi
  fi
done

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
if [[ $FAILED -ne 0 ]]; then
  echo "❌ Bootstrap incomplete: fix the repos marked above and run it again."
  exit 1
fi
echo "✨ Bootstrap complete!"
echo ""
echo "Next steps:"
echo "  1. cd $WORKSPACE_ROOT"
echo "  2. ./scripts/status.sh (verify all repos)"
