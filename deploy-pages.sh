#!/usr/bin/env bash
set -euo pipefail

REMOTE_URL="git@github.com:jbreslok/dual-perspective.git"
PAGES_URL="https://jbreslok.github.io/dual-perspective/"
DEPLOY_FILES=(
  "index.html"
  "standalone.js"
  "standalone.html"
  "src"
  "images"
  "README.md"
  "package.json"
  ".gitignore"
  "deploy-pages.ps1"
  "deploy-pages.sh"
)

require_command() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "Required command '$1' was not found." >&2
    exit 1
  fi
}

require_command git
require_command node

if [ ! -d ".git" ]; then
  echo "This folder is not a Git repository. Run this script from the project root." >&2
  exit 1
fi

echo "Checking static JavaScript syntax..."
node --check standalone.js
node --check src/events.js

CURRENT_BRANCH="$(git branch --show-current)"
if [ "$CURRENT_BRANCH" != "main" ]; then
  echo "Renaming current branch to main..."
  git branch -M main
fi

if ! EXISTING_ORIGIN="$(git remote get-url origin 2>/dev/null)"; then
  echo "Adding origin remote..."
  git remote add origin "$REMOTE_URL"
elif [ "$EXISTING_ORIGIN" != "$REMOTE_URL" ]; then
  echo "Updating origin remote..."
  git remote set-url origin "$REMOTE_URL"
fi

echo "Staging static site files..."
git add -- "${DEPLOY_FILES[@]}"

if [ -n "$(git diff --cached --name-only)" ]; then
  TIMESTAMP="$(date '+%Y-%m-%d %H:%M:%S')"
  git commit -m "Deploy static GitHub Pages site ($TIMESTAMP)"
else
  echo "No staged changes to commit."
fi

echo "Pushing main to origin..."
git push -u origin main

echo
echo "Deployment pushed. If GitHub Pages is configured for main / root, your site will be available at:"
echo "$PAGES_URL"
