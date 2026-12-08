#!/usr/bin/env bash
# The only thing the publishing key from GitHub is allowed to run on this server.
# Installed as /usr/local/bin/lindrize-deploy-gate and named in the deploy user's
# authorized_keys file, so the key cannot open a shell or run anything else.
#
# It accepts exactly three requests:
#   1. rsync uploading one new release folder
#   2. activate <release>   switch the site to that release, keep the newest 8
#      preview <release>    show that release on preview.lindrize.online only
#   3. list                 show the releases and which one is live
set -euo pipefail

SITE="${LINDRIZE_SITE_DIR:-/var/www/lindrize}"
KEEP=8
ID='[0-9]{8}-[0-9]{6}-[0-9a-f]{7}'
request="${SSH_ORIGINAL_COMMAND:-}"

refuse() {
  echo "lindrize-deploy-gate: refused" >&2
  exit 1
}

live() { readlink "$SITE/current" 2>/dev/null | sed 's#^releases/##' || true; }
previewed() { readlink "$SITE/preview" 2>/dev/null | sed 's#^releases/##' || true; }

if [[ "$request" =~ ^rsync\ --server\ -[a-zA-Z]+e\.[a-zA-Z]+(\ --delete)?\ \.\ releases/($ID)/$ ]]; then
  # Upload only: "--sender" (reading files back) never matches the pattern above.
  cd "$SITE"
  mkdir -p releases
  # shellcheck disable=SC2086  # the pattern above allows only safe characters
  exec $request
fi

if [[ "$request" =~ ^(activate|preview)\ ($ID)$ ]]; then
  # "activate" switches the site visitors see; "preview" switches preview.lindrize.online only.
  kind="${BASH_REMATCH[1]}"
  release="${BASH_REMATCH[2]}"
  link=current
  [[ "$kind" == preview ]] && link=preview
  cd "$SITE"
  [[ -f "releases/$release/index.html" && -f "releases/$release/ar/index.html" ]] || {
    echo "Release $release is missing or incomplete. Nothing was changed." >&2
    exit 1
  }
  # Make the new link beside the old one, then swap in a single step: visitors never see a gap.
  ln -sfn "releases/$release" "$link.new"
  mv -T "$link.new" "$link"
  [[ "$link" == current ]] && echo "Live: $release" || echo "Preview: $release"
  # Keep the newest releases, and never the one that is live or in preview.
  keep_live="$(readlink current 2>/dev/null | sed 's#^releases/##' || true)"
  keep_preview="$(readlink preview 2>/dev/null | sed 's#^releases/##' || true)"
  ls -1 releases | grep -E "^$ID$" | sort -r | tail -n +$((KEEP + 1)) | while read -r old; do
    [[ "$old" == "$keep_live" || "$old" == "$keep_preview" ]] || rm -rf -- "releases/$old"
  done
  exit 0
fi

if [[ "$request" == "list" ]]; then
  now="$(live)"
  pre="$(previewed)"
  ls -1 "$SITE/releases" 2>/dev/null | grep -E "^$ID$" | sort -r | while read -r r; do
    tag=""
    [[ "$r" == "$now" ]] && tag="  (live)"
    [[ "$r" == "$pre" ]] && tag="$tag  (preview)"
    echo "$r$tag"
  done
  exit 0
fi

refuse
