#!/bin/bash
# status.sh: Show branch, uncommitted changes, and ahead/behind for each repo
# Usage: ./status.sh [--pull]
# --pull: attempt fast-forward pull on clean repos only

WORKSPACE_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PULL_FLAG=0
if [[ "$1" == "--pull" ]]; then
  PULL_FLAG=1
fi

cd "$WORKSPACE_ROOT"

# Repo list (space-separated for bash 3.2 compatibility)
REPOS_LIST="jairus-packages jairus-starter jairus-plugin jairus-sandbox"

echo "📊 Jairus Workspace Status"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

for repo in $REPOS_LIST; do
  if [[ ! -e "$repo" ]]; then
    # bootstrap.sh skips the private core repos for anyone without access: not an error.
    echo "⏭️  $repo: not cloned (./scripts/bootstrap.sh; jairus-packages and jairus-sandbox need access)"
    echo ""
    continue
  fi
  if [[ ! -d "$repo/.git" ]]; then
    echo "❌ $repo: Not a git repo"
    echo ""
    continue
  fi

  cd "$repo"

  # Get branch name
  branch=$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "unknown")

  # Check for uncommitted changes, untracked files included
  if [[ -z "$(git status --porcelain 2>/dev/null)" ]]; then
    changes="✅ clean"
    is_clean=1
  else
    changes="⚠️  uncommitted changes"
    is_clean=0
  fi

  # Check ahead/behind (only if tracking a remote branch)
  if git rev-parse --abbrev-ref HEAD@'{u}' >/dev/null 2>&1; then
    # commits on each side since the branches split, so a diverged branch shows both
    counts=$(git rev-list --left-right --count HEAD...HEAD@'{u}' 2>/dev/null || echo "0 0")
    ahead=${counts%%[[:space:]]*}
    behind=${counts##*[[:space:]]}

    if [[ $ahead -gt 0 && $behind -gt 0 ]]; then
      status="⇅ diverged: $ahead ahead, $behind behind"
    elif [[ $behind -gt 0 ]]; then
      status="↓ $behind behind"
    elif [[ $ahead -gt 0 ]]; then
      status="↑ $ahead ahead"
    else
      status="✓ in sync"
    fi
  else
    status="⊙ not tracking remote"
  fi

  # Latest commit (handle empty repos)
  commit_count=$(git rev-list --count HEAD 2>/dev/null || echo 0)
  if [[ "$commit_count" -eq 0 ]]; then
    commit="(no commits yet)"
  else
    commit=$(git log -1 --pretty=format:"%h %s" 2>/dev/null || echo "unknown")
  fi

  echo "$repo"
  echo "  branch: $branch | $changes"
  echo "  status: $status"
  echo "  latest: $commit"

  # Optional: fast-forward pull on clean repos
  if [[ $PULL_FLAG -eq 1 && $is_clean -eq 1 ]]; then
    if git rev-parse --abbrev-ref HEAD@'{u}' >/dev/null 2>&1; then
      echo "  pulling..."
      git pull --ff-only 2>&1 | sed 's/^/    /'
    fi
  fi

  echo ""
  cd ..
done

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
if [[ $PULL_FLAG -eq 0 ]]; then
  echo "To pull all clean repos: ./scripts/status.sh --pull"
fi
