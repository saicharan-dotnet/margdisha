#!/usr/bin/env bash
# Instagram Reels for the lively Shorts in a render manifest ([{dir, out, outDir}], as render-jobs.cjs takes):
# renders the Instagram copies build.mjs prepared (<dir>/<lang>-ig: "Follow" + "link in bio" ending) and publishes them
# as their own release "<TAG>-instagram", so they arrive in a separate mail titled Instagram, after the YouTube one.
# The release gate holds them together with their YouTube Shorts (same names), see scripts/gate/publish.sh.
#   bash scripts/shorts/lively/reels-publish.sh MANIFEST TAG TITLE
# With TEST_RUN=true the files are copied to test-out/ instead.
set -uo pipefail
m=$1 tag=$2 title=$3
RENDER=ig NODE_PATH=$(npm root -g) node scripts/shorts/lively/render-jobs.cjs "$m" || echo "Instagram render had errors"
files=()
while IFS=$'\t' read -r out od; do
  for f in "$od/instagram/$out"-*; do [ -f "$f" ] && files+=("$f"); done
done < <(jq -r '.[] | [.out, .outDir] | @tsv' "$m")
ls "${files[@]}" 2>/dev/null | grep -q '\.mp4$' || { echo "No Instagram Reels for $tag"; exit 0; }
{
  echo "📸 **For INSTAGRAM only. Do not upload these to YouTube** (the YouTube Shorts came in their own mail)."
  echo
  echo "Upload the **-te-instagram.mp4** (Telugu) first; the English one is optional. Tap **Edit cover** and pick the matching **-instagram-thumb.jpg**, and paste the caption below."
  for f in "${files[@]}"; do
    case "$f" in *.txt) echo; echo "### $(basename "$f" .txt)"; echo '```'; cat "$f"; echo '```';; esac
  done
} > reels-notes.md
if [ "${TEST_RUN:-}" = "true" ]; then mkdir -p test-out && cp "${files[@]}" test-out/; exit 0; fi
bash scripts/gate/publish.sh "$tag-instagram" "📸 Instagram Reels: $title" reels-notes.md "${files[@]}" || echo "Instagram release failed: $tag-instagram"
