#!/usr/bin/env bash
# Publish video files as a release, but only the ones that passed the release gate (scripts/gate/gate.mjs).
#   bash scripts/gate/publish.sh TAG TITLE NOTES_FILE FILE...
# A file is held when its name starts with "<name>." or "<name>-" for a name that failed in $GATE_OUT (gate-held.json),
# or when $HOLD_AS names a failed video (a long video that failed holds its clips and Telugu Shorts too).
# Held files go into a DRAFT release "<TAG>-held" (drafts send no mail) whose notes start with the reasons.
# $DRAFT=1 makes the main release a draft too (a remake for checking). Exit 0 when a release was made.
set -uo pipefail
tag=$1 title=$2 notes=$3; shift 3
repo=${VIDEO_REPO:-${GITHUB_REPOSITORY:-saicharan-dotnet/margdisha}}
gate=${GATE_OUT:-gate-held.json}
held_names=()
[ -f "$gate" ] && mapfile -t held_names < <(jq -r '.[] | select(.pass == false) | .name' "$gate")
is_held() {
  local b; b=$(basename "$1")
  for n in "${held_names[@]}"; do
    [ -n "${HOLD_AS:-}" ] && [ "$n" = "$HOLD_AS" ] && return 0
    case "$b" in "$n".*|"$n"-*) return 0;; esac
  done
  return 1
}
# Every mail says which app its videos are for (user, 28 Dec 2026: YouTube and Instagram videos both come by mail).
case "$title" in *Instagram*) ;; *) title="▶ YouTube · $title";; esac
pass=() held=()
for f in "$@"; do if is_held "$f"; then held+=("$f"); else pass+=("$f"); fi; done
made=1
if [ ${#pass[@]} -gt 0 ]; then
  gh release create ${DRAFT:+--draft} --repo "$repo" "$tag" "${pass[@]}" --title "$title" --notes-file "$notes" && made=0 || echo "release failed: $tag"
  echo "Release: https://github.com/$repo/releases/tag/$tag" >> "${GITHUB_STEP_SUMMARY:-/dev/null}"
fi
if [ ${#held[@]} -gt 0 ]; then
  {
    echo "**Held: not sent for upload.** The last check found these problems, so this is a draft (no mail). Fix the facts and remake it, or delete this draft."
    echo
    for n in "${held_names[@]}"; do
      hit=; [ "$n" = "${HOLD_AS:-}" ] && hit=1
      for f in "${held[@]}"; do case "$(basename "$f")" in "$n".*|"$n"-*) hit=1;; esac; done
      [ -n "$hit" ] && jq -r --arg n "$n" '.[] | select(.name == $n) | "- **\(.name)**: \(.problems | join("; "))"' "$gate"
    done
    echo
    cat "$notes"
  } > "$notes.held"
  gh release create --draft --repo "$repo" "$tag-held" "${held[@]}" --title "⏸ Held for checking: $title" --notes-file "$notes.held" && made=0 || echo "held draft failed: $tag-held"
  echo "Held (draft, no mail): ${held[*]}" | tee -a "${GITHUB_STEP_SUMMARY:-/dev/null}"
fi
exit $made
