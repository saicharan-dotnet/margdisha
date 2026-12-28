#!/usr/bin/env bash
# Render the Telugu topic Shorts in topic-out/made.json (topic-shorts.mjs) and publish one release per long video.
# Needs ffmpeg, python3-numpy, python3-pil, playwright (global) and GH_TOKEN. Nothing is uploaded to YouTube.
set -uo pipefail
[ -f topic-out/made.json ] && [ "$(cat topic-out/made.json)" != "[]" ] || { echo "No topic Shorts."; exit 0; }
NODE_PATH=$(npm root -g) node scripts/shorts/lively/render-jobs.cjs topic-out/made.json
for topic in $(jq -r '[.[].topic] | unique | .[]' topic-out/made.json); do
  name=$(jq -r --arg t "$topic" '[.[] | select(.topic == $t)][0].name' topic-out/made.json)
  files=()
  for out in $(jq -r --arg t "$topic" '.[] | select(.topic == $t) | .out' topic-out/made.json); do
    for f in "topic-final/$out".mp4 "topic-final/$out"-thumb.jpg "topic-final/$out".txt "topic-final/$out"-te.mp4 "topic-final/$out"-te-thumb.jpg "topic-final/$out"-te.txt; do
      [ -f "$f" ] && files+=("$f")
    done
  done
  [ ${#files[@]} -eq 0 ] && continue
  {
    echo "Telugu Shorts on **$name**, one for each part the English clips cover, made from the same facts as the long video. **In the upload screen, set RELATED VIDEO to the long $name video.** Set each -thumb.jpg as the cover and copy the title, description, tags and pinned comment from the .txt."
    for f in "${files[@]}"; do case "$f" in *.txt) echo; echo "### $(basename "$f" .txt)"; echo '```'; cat "$f"; echo '```';; esac; done
  } > topic-notes.md
  tag="telugu-shorts-$topic-$(date -u +%Y%m%d-%H%M)"
  # a Short that failed the release gate, or all of them when the long video failed, goes into a draft (no mail)
  HOLD_AS="explainer-$topic" bash scripts/gate/publish.sh "$tag" "🎬 Telugu Shorts: $name" topic-notes.md "${files[@]}" || echo "release failed: $tag"
  jq --arg t "$topic" '[.[] | select(.topic == $t)]' topic-out/made.json > topic-out/reel-manifest.json
  HOLD_AS="explainer-$topic" bash scripts/shorts/lively/reels-publish.sh topic-out/reel-manifest.json "$tag" "🎬 $name"
done
