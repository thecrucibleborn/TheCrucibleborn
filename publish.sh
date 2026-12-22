# Puts dist/ on the live site: bash publish.sh ../path/to/a/clone/of/main "What changed"
# It stops at the first thing that goes wrong, so the two pages and their looks always go up in one push.
set -e
S=$(cd "$(dirname "$0")" && pwd)/dist; cd "$1"; git pull -q --ff-only
mkdir -p progress thumbthumb; cp "$S"/*.* progress/; cp "$S"/thumbthumb/*.* thumbthumb/
rm -rf looks; cp -r "$S/looks" looks
diff -rq looks "$S/looks"; for f in index.html sw.js; do cmp "$S/$f" progress/$f; cmp "$S/thumbthumb/$f" thumbthumb/$f; done
git add -A; git status --short; git commit -q -m "$2" -m "${3:-Co-Authored-By: Claude <noreply@anthropic.com>}"; git push -q origin HEAD:main; git log --oneline -1
