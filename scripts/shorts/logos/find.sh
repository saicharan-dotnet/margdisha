# One-time helper (Dec 2026): looks up logos on Wikimedia Commons / Wikipedia from GitHub; it was run from a temporary workflow.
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
  for t in 1 2 3 4 5; do grep -q too-busy "$out/$key.json" || break; sleep $((t*8)); curl -sSG -A "$UA" 'https://commons.wikimedia.org/w/api.php' \
    --data-urlencode "action=query" --data-urlencode "generator=search" --data-urlencode "gsrsearch=$query" \
    --data-urlencode "gsrnamespace=6" --data-urlencode "gsrlimit=6" --data-urlencode "prop=imageinfo" \
    --data-urlencode "iiprop=url" --data-urlencode "iiurlwidth=500" --data-urlencode "format=json" -o "$out/$key.json"; done
  jq -r '.query.pages // {} | to_entries | sort_by(.value.index) | .[] | "\(.value.index) \(.value.title)"' "$out/$key.json"
  n=0
  for u in $(jq -r '.query.pages // {} | to_entries | sort_by(.value.index) | .[].value.imageinfo[0].thumburl' "$out/$key.json"); do
    n=$((n+1)); curl -sSL -A "$UA" "$u" -o "$out/$key-$n.png"; sleep 1
  done
done < scripts/shorts/logos/queries.txt
# exact Commons file names (no search needed)
while IFS='|' read -r key title; do
  [ -z "$key" ] && continue
  echo "== file $key: $title"
  curl -sSG -A "$UA" 'https://commons.wikimedia.org/w/api.php' --data-urlencode "action=query" --data-urlencode "titles=$title" \
    --data-urlencode "prop=imageinfo" --data-urlencode "iiprop=url" --data-urlencode "iiurlwidth=500" --data-urlencode "format=json" -o "$out/file-$key.json"
  u=$(jq -r '.query.pages[]?.imageinfo[0].thumburl // empty' "$out/file-$key.json"); echo "  $u"
  [ -n "$u" ] && curl -sSL -A "$UA" "$u" -o "$out/file-$key.png"; sleep 1
done < scripts/shorts/logos/files.txt
# the infobox logo of each body's English Wikipedia article
while IFS='|' read -r key article; do
  [ -z "$key" ] && continue
  echo "== wiki $key: $article"
  curl -sSG -A "$UA" 'https://en.wikipedia.org/w/api.php' --data-urlencode "action=query" --data-urlencode "titles=$article" --data-urlencode "redirects=1" \
    --data-urlencode "prop=pageimages|images" --data-urlencode "piprop=original|name" --data-urlencode "imlimit=50" --data-urlencode "format=json" -o "$out/wiki-$key.json"
  jq -r '.query.pages[]? | "  main: \(.pageimage // "-") \(.original.source // "")", (.images[]?.title | select(test("logo|emblem|seal";"i")) | "  img: " + .)' "$out/wiki-$key.json"
  u=$(jq -r '.query.pages[]?.original.source // empty' "$out/wiki-$key.json"); [ -n "$u" ] && curl -sSL -A "$UA" "$u" -o "$out/wiki-$key.${u##*.}"
  for t in $(jq -r '.query.pages[]? | .images[]?.title | select(test("logo|emblem|indian.railway|IR_|seal";"i")) | gsub(" ";"_")' "$out/wiki-$key.json" | head -6); do
    v=$(curl -sSG -A "$UA" 'https://en.wikipedia.org/w/api.php' --data-urlencode "action=query" --data-urlencode "titles=${t//_/ }" --data-urlencode "prop=imageinfo" --data-urlencode "iiprop=url" --data-urlencode "iiurlwidth=500" --data-urlencode "format=json" | jq -r '.query.pages[]?.imageinfo[0].thumburl // empty')
    echo "  logo file $t -> $v"; [ -n "$v" ] && curl -sSL -A "$UA" "$v" -o "$out/wiki-$key-$(echo "$t" | tr -cd 'A-Za-z0-9' | cut -c1-30).png"; sleep 1
  done
done < scripts/shorts/logos/wiki.txt
# also the logo images named on each body's own home page
while IFS='|' read -r key site; do
  [ -z "$key" ] && continue
  echo "== site $key: $site"
  curl -sSL -m 30 -A 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120' "$site" -o "$out/site-$key.html" -w '%{http_code}\n' || continue
  m=0
  for u in $(grep -oiE '(src|href)="[^"]*logo[^"]*\.(png|svg|jpg|jpeg|webp)[^"]*"' "$out/site-$key.html" | cut -d'"' -f2 | sort -u | head -6); do
    case "$u" in http*) ;; //*) u="https:$u" ;; /*) u="$(echo "$site" | cut -d/ -f1-3)$u" ;; *) u="${site%/}/$u" ;; esac
    m=$((m+1)); echo "  $u"; curl -sSL -m 30 -A 'Mozilla/5.0' "$u" -o "$out/site-$key-$m.${u##*.}"
  done
done < scripts/shorts/logos/sites.txt
ls -la "$out"
