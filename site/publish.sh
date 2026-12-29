#!/bin/sh
# Builds raccoon-orbital.pages.dev: the showcase, plus the parts page running on the real orbital.css and orbital.js.
#   sh site/publish.sh          puts the pages in site/build, to look at first
#   sh site/publish.sh online   does that, then puts them online
set -e
cd "$(dirname "$0")"
rm -rf build && mkdir build
cp showcase/* ../parts.html ../orbital.css ../orbital.js build/
sed -i.bak 's#site/showcase/icon.svg#icon.svg#' build/parts.html && rm build/parts.html.bak
echo "Built in site/build."
[ "$1" = online ] || exit 0
git fetch -q origin main
if [ -n "$(git status --porcelain)" ] || [ "$(git rev-parse HEAD)" != "$(git rev-parse origin/main)" ]; then
  echo "Not published. Upload your changes to GitHub first, so the site never shows something the repository doesn't have."; exit 1
fi
npx --yes wrangler@latest pages deploy --branch main
