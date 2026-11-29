# Jairus Workspace

A multi-repo workspace for building AI-powered applications. Four independent repositories, one coordination layer.

## The Four Repos

| Repo | Purpose | Never Contains |
|------|---------|-----------------|
| **jairus-packages** | Shared platform (@jairus/* npm packages) | Product logic, auth wiring, app routes |
| **jairus-starter** | Next.js template with closed/open zones | Reusable components, other products' code |
| **jairus-plugin** | Workflow orchestration (gates & skills) | Application code, UI, business logic |
| **jairus-sandbox** | Component gallery & UI showcase (mock data) | Production logic, database queries, auth |

**Flow:** `starter` → `packages` ← `sandbox`, `plugin` (one-way, promote don't copy)

## Quick Start

```bash
# 1. Clone workspace and child repos
./scripts/bootstrap.sh

# 2. Check status of all repos
./scripts/status.sh

# 3. Work in your repo (changes stay there only)
cd jairus-starter && git add . && git commit -m "..." && git push
```

## Key Rule

**Each repo is independent.** When you change something in `jairus-starter`, commit and push it there—not in the workspace. The workspace tracks coordination only. Run `git status` from here; it should show nothing from the four child folders.
