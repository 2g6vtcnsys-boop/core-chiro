#!/bin/sh
# Copies the site into his own repo (a clone of 2g6vtcnsys-boop/core-chiro),
# with a copy of the Blueprint editor package in vendor/. Site code only:
# briefs, scout notes, previews and seo/ stay in the vault.
#
# His repo owns his content: src/editable/ and public/uploads/ change there
# when he publishes. So this first copies those BACK into the vault, then
# copies everything else out. Commit and push in the repo by hand.
#   scripts/export-repo.sh /Volumes/seagate/core-chiro-site
set -eu
here=$(cd "$(dirname "$0")/.." && pwd)
dest=${1:?usage: export-repo.sh <clone of his repo>}
pkg="$here/../../../../blueprint-editor/package"
[ -d "$dest/.git" ] || { echo "$dest isn't a git clone"; exit 1; }

# 1. his content, repo → vault (only once the repo has some)
if [ -d "$dest/src/editable" ]; then
  rsync -a --delete "$dest/src/editable/" "$here/src/editable/"
  if [ -d "$dest/public/uploads" ]; then mkdir -p "$here/public/uploads"; rsync -a "$dest/public/uploads/" "$here/public/uploads/"; fi
fi

# 2. the site, vault → repo
rsync -a --delete \
  --exclude .git --exclude node_modules --exclude 'dist*' --exclude .ssr-live --exclude .edit-live \
  --exclude _inputs --exclude previews --exclude seo --exclude '*.md' --exclude tsconfig.tsbuildinfo \
  --exclude .DS_Store --exclude vendor --exclude CNAME --exclude '.env*' \
  "$here/" "$dest/"
cp "$here/scripts/repo-README.md" "$dest/README.md"
rsync -a --delete --exclude .DS_Store "$pkg/src/" "$dest/vendor/blueprint-editor/src/"
# the package's paths in tsconfig point into the vault; in the repo, at vendor/
sed -e 's#\.\./\.\./\.\./\.\./blueprint-editor/package/src#./vendor/blueprint-editor/src#g' "$here/tsconfig.json" > "$dest/tsconfig.json"
echo "exported to $dest"
