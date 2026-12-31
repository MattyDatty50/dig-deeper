#!/bin/bash
# Plays the game in headless Chrome and checks the rules. Run: bash tests/run.sh
cd "$(dirname "$0")/.." && python3 build.py || exit 1
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
check() {
  python3 - "$1" "$TMP" <<'P'
import sys
n, tmp = sys.argv[1:]
js = '\n'.join(open(f'tests/{f}.js').read() for f in ('bot', 'boss', *(['online'] if n in ('net', 'admin', 'daily') else []), n))
open(f'{tmp}/{n}.html', 'w').write(open('index.html').read().replace('</body>', f'<script>{js}</script></body>'))
P
  "$CHROME" --headless=new --user-data-dir="$TMP/chrome-$1" --window-size=1280,800 --virtual-time-budget=4000 \
    --enable-logging=stderr --screenshot="$TMP/$1.png" "file://$TMP/$1.html" 2>&1 |
    grep CONSOLE | grep -v AudioContext | sed 's/.*CONSOLE[^"]*"//;s/", source.*//' > "$TMP/$1.txt"
}
for t in caves gear lift king furnace surface scoria net admin finds daily hollow rare silly arsenal; do check $t & done; wait
cat "$TMP"/*.txt
if grep -qE 'FAIL|Uncaught|missed [1-9]' "$TMP"/*.txt || [ "$(cat "$TMP"/*.txt | grep -cE 'PASS|missed 0')" -lt 483 ]; then echo "Something failed"; exit 1; fi
echo "All checks passed"
