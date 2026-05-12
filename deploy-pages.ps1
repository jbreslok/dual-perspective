$ErrorActionPreference = "Stop"

$remoteUrl = "git@github.com:jbreslok/dual-perspective.git"
$pagesUrl = "https://jbreslok.github.io/dual-perspective/"
$deployFiles = @(
  "index.html",
  "standalone.js",
  "standalone.html",
  "src",
  "images",
  "README.md",
  "package.json",
  ".gitignore"
)

function Require-Command($name) {
  if (-not (Get-Command $name -ErrorAction SilentlyContinue)) {
    throw "Required command '$name' was not found. Install Git for Windows, then run this script again from a Git-enabled terminal."
  }
}

Require-Command "git"

if (-not (Test-Path ".git")) {
  throw "This folder is not a Git repository. Run this script from the project root."
}

Write-Host "Checking static JavaScript syntax..."
node --check standalone.js
node --check src/events.js

$currentBranch = git branch --show-current
if ($currentBranch -ne "main") {
  Write-Host "Renaming current branch to main..."
  git branch -M main
}

$existingOrigin = git remote get-url origin 2>$null
if ($LASTEXITCODE -ne 0) {
  Write-Host "Adding origin remote..."
  git remote add origin $remoteUrl
} elseif ($existingOrigin -ne $remoteUrl) {
  Write-Host "Updating origin remote..."
  git remote set-url origin $remoteUrl
}

Write-Host "Staging static site files..."
git add -- $deployFiles

$stagedChanges = git diff --cached --name-only
if ($stagedChanges) {
  $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
  git commit -m "Deploy static GitHub Pages site ($timestamp)"
} else {
  Write-Host "No staged changes to commit."
}

Write-Host "Pushing main to origin..."
git push -u origin main

Write-Host ""
Write-Host "Deployment pushed. If GitHub Pages is configured for main / root, your site will be available at:"
Write-Host $pagesUrl
