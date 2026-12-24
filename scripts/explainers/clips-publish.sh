#!/usr/bin/env bash
# Render the Shorts listed in clips-out/made.json (made by clips.mjs) and publish one release per long video.
# Needs ffmpeg, playwright (global) and GH_TOKEN. Nothing is uploaded to YouTube.
set -uo pipefail
[ -f clips-out/made.json ] || { echo "No clips."; exit 0; }
n=$(node -e "console.log(require('./clips-out/made.json').length)")
[ "$n" = "0" ] && { echo "No clips."; exit 0; }
for i in $(seq 0 $((n - 1))); do
  topic=$(node -e "console.log(require('./clips-out/made.json')[$i].topic)")
  name=$(node -e "console.log(require('./clips-out/made.json')[$i].name)")
  files=()
  for c in $(node -e "require('./clips-out/made.json')[$i].clips.forEach(c=>console.log(c.name))"); do
    w="clips-work/$c"
    if NODE_PATH=$(npm root -g) node scripts/ad/guides/render/ashort.cjs "$c" "$w"; then
      # board thumbnail (same style as the daily Shorts) replaces the old ashort cover when its spec exists
      [ -f "$w/thumb-spec.json" ] && { NODE_PATH=$(npm root -g) node scripts/shorts/lively/thumb-board.cjs "$w/thumb-spec.json" "$w" || echo "board thumbnail failed: $c (old cover kept)"; }
      files+=("$w/$c.mp4" "$w/$c-thumb.jpg" "$w/$c.txt")
    else echo "render failed: $c"; fi
  done
  [ ${#files[@]} -eq 0 ] && continue
  tag="clips-$topic-$(date -u +%Y%m%d-%H%M)"
  {
    echo "$(( ${#files[@]} / 3 )) Shorts cut from the long **$name** explainer video, ready to check and upload."
    echo
    echo "Each one is a hook, one part of the long video (same narration), and an ending that sends viewers to the full video. Upload the .mp4 as a Short, use the -thumb.jpg if you want, and copy the title, description, tags and pinned comment from the .txt. **In the upload screen, set RELATED VIDEO to the long $name video**, so Short viewers can jump to it."
    for f in "${files[@]}"; do case "$f" in *.txt) echo; echo '```'; cat "$f"; echo '```';; esac; done
  } > clips-notes.md
  gh release create ${DRAFT:+--draft} --repo "${VIDEO_REPO:-${GITHUB_REPOSITORY:-saicharan-dotnet/margdisha}}" "$tag" "${files[@]}" --title "✂️ Shorts from the $name long video" --notes-file clips-notes.md || echo "release failed: $tag"
  echo "Release: https://github.com/${VIDEO_REPO:-${GITHUB_REPOSITORY:-saicharan-dotnet/margdisha}}/releases/tag/$tag" >> "${GITHUB_STEP_SUMMARY:-/dev/null}"
done
