#!/usr/bin/env bash
# Looks up organisation logos on Wikimedia Commons and saves PNG candidates in $1 (runs on GitHub).
set -u
out=${1:-logo-out}; mkdir -p "$out"
UA='MargDishaLogoFinder/1.0 (https://margdisha.com)'
while IFS='|' read -r key query; do
  [ -z "$key" ] && continue
  echo "== $key: $query"
  curl -sSG -A "$UA" 'https://commons.wikimedia.org/w/api.php' \
    --data-urlencode "action=query" --data-urlencode "generator=search" --data-urlencode "gsrsearch=$query" \
    --data-urlencode "gsrnamespace=6" --data-urlencode "gsrlimit=6" --data-urlencode "prop=imageinfo" \
    --data-urlencode "iiprop=url" --data-urlencode "iiurlwidth=500" --data-urlencode "format=json" -o "$out/$key.json" || continue
  jq -r '.query.pages // {} | to_entries | sort_by(.value.index) | .[] | "\(.value.index) \(.value.title)"' "$out/$key.json"
  n=0
  for u in $(jq -r '.query.pages // {} | to_entries | sort_by(.value.index) | .[].value.imageinfo[0].thumburl' "$out/$key.json"); do
    n=$((n+1)); curl -sSL -A "$UA" "$u" -o "$out/$key-$n.png"; sleep 1
  done
done < scripts/shorts/logos/queries.txt
ls -la "$out"
