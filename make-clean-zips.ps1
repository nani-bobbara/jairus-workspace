<#
.SYNOPSIS
  Package each Jairus repository (jairus-plugin, jairus-starter, jairus-sandbox, jairus-packages,
  and the workspace repository itself, as jairus-workspace) into a clean .zip.

.DESCRIPTION
  "Clean" = only files git considers non-ignored. Anything listed in a repo's
  .gitignore (node_modules/, .next/, .env*, build output, etc.) is excluded
  automatically, because the file list comes from:

      git ls-files --cached --others --exclude-standard

  which is (tracked files) plus (untracked files that are NOT ignored) -- i.e.
  the current working tree minus everything .gitignore excludes.

  No Node, npm, or external zip binary required -- just git and PowerShell's
  built-in ZIP support. Each zip contains files at the archive root.

  After a repo's new zip is written, older versions of that repo's zip are
  deleted, so only the most recently created one is kept.

  The workspace repository is this script's own folder. Its .gitignore excludes
  the four repositories (each has its own history and its own zip) and the zips
  themselves; the script also skips any .zip at the workspace root, so a
  workspace zip never contains another zip.

.NOTES
  Run from anywhere; it resolves paths relative to its own location:
      powershell -File .\make-clean-zips.ps1
#>

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression            # ZipArchive, ZipArchiveMode, CompressionLevel
Add-Type -AssemblyName System.IO.Compression.FileSystem # ZipFile, ZipFileExtensions

# Root = the folder this script lives in: the workspace repository, holding the four repositories.
$root  = $PSScriptRoot
# Name = the zip's name; Path = the repository's folder. The workspace is the root itself.
$repos = @(
  @{ Name = 'jairus-plugin';    Path = Join-Path $root 'jairus-plugin' },
  @{ Name = 'jairus-starter';   Path = Join-Path $root 'jairus-starter' },
  @{ Name = 'jairus-sandbox';   Path = Join-Path $root 'jairus-sandbox' },
  @{ Name = 'jairus-packages';  Path = Join-Path $root 'jairus-packages' },
  @{ Name = 'jairus-workspace'; Path = $root }
)

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  throw "git is not on PATH. This script needs git."
}

# Next 3-digit sequence number for a repo: max existing <repo>.NNN.zip + 1.
# Also counts the older <repo>-NNN.zip names so numbering continues from them.
function Get-NextSeq($rootDir, $repoName) {
  $max = 0
  $pattern = "^$([regex]::Escape($repoName))[.-](\d{3})\.zip$"
  Get-ChildItem -LiteralPath $rootDir -Filter "$repoName*.zip" -File -ErrorAction SilentlyContinue |
    ForEach-Object {
      if ($_.Name -match $pattern) {
        $n = [int]$Matches[1]
        if ($n -gt $max) { $max = $n }
      }
    }
  return $max + 1
}

foreach ($entry in $repos) {
  $repo     = $entry.Name
  $repoPath = $entry.Path

  if (-not (Test-Path (Join-Path $repoPath '.git'))) {
    Write-Warning "Skipping '$repo': no git repo at $repoPath"
    continue
  }

  $seq = Get-NextSeq $root $repo
  if ($seq -gt 999) { Write-Warning "Skipping '$repo': sequence exceeded 999"; continue }
  $num = '{0:D3}' -f $seq

  Write-Host "Packing $repo -> $repo.$num.zip ..." -ForegroundColor Cyan

  # Clean file list (respects .gitignore). -z NUL-delimits to survive odd names.
  $raw = & git -C $repoPath ls-files --cached --others --exclude-standard -z
  $files = $raw -split "`0" | Where-Object { $_ -ne '' }
  # The workspace holds the zips this script writes: never pack one into another.
  if ($repoPath -eq $root) { $files = $files | Where-Object { $_ -notmatch '^[^/\\]+\.zip$' } }
  if (-not $files) { Write-Warning "  no files found for $repo, skipped"; continue }

  # Write entries at the archive root (no wrapper folder) with forward-slash
  # paths, so it extracts cleanly on Windows, macOS and Linux alike.
  # (PowerShell 5.1 Compress-Archive can emit backslash separators, which break
  # extraction on non-Windows tools -- so we use System.IO.Compression directly.)
  $zip = Join-Path $root "$repo.$num.zip"
  if (Test-Path -LiteralPath $zip) { Remove-Item -LiteralPath $zip -Force }

  $copied  = 0
  $dotFiles = 0
  $archive = [System.IO.Compression.ZipFile]::Open($zip, [System.IO.Compression.ZipArchiveMode]::Create)
  try {
    foreach ($f in $files) {
      $src = Join-Path $repoPath $f
      if (-not (Test-Path -LiteralPath $src -PathType Leaf)) { continue }  # deleted-but-listed
      $entry = ($f -replace '\\', '/')                                     # archive-root path, POSIX slashes
      [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
        $archive, $src, $entry, [System.IO.Compression.CompressionLevel]::Optimal)
      $copied++
      if ($entry -match '(^|/)\.') { $dotFiles++ }
    }
  } finally {
    $archive.Dispose()
  }

  $sizeMB = [math]::Round((Get-Item -LiteralPath $zip).Length / 1MB, 2)
  Write-Host ("  -> {0}  ({1} files, {2} dot-prefixed, {3} MB)" -f (Split-Path -Leaf $zip), $copied, $dotFiles, $sizeMB) -ForegroundColor Green

  # New zip is complete: remove every older <repo>.NNN.zip / <repo>-NNN.zip.
  $oldPattern = "^$([regex]::Escape($repo))[.-]\d{3}\.zip$"
  Get-ChildItem -LiteralPath $root -Filter "$repo*.zip" -File |
    Where-Object { $_.Name -match $oldPattern -and $_.FullName -ne (Get-Item -LiteralPath $zip).FullName } |
    ForEach-Object {
      Remove-Item -LiteralPath $_.FullName -Force
      Write-Host "  removed old $($_.Name)" -ForegroundColor DarkGray
    }
}

Write-Host "Done. Zips are in: $root" -ForegroundColor Cyan
