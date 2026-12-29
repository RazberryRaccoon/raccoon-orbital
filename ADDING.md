# Adding something new to the design language

For an AI that has just made a new element with Will in one of his projects. Adding it here means it only ever gets made once.

**Working for somebody else?** You can't upload here, but you are free to change the files. Make their own copy of this repository (a fork) and add the element there.

## Before you start

1. **Will decides.** Show him the element working first. Then ask, "Want me to add this to the design language and your site?" One yes covers one element. It is not a yes to other changes.
2. **You need a computer signed in to GitHub as RazberryRaccoon.** `gh auth status` tells you. Without that, don't try to work around it. Give Will a short description of the element and its finished code, so he can hand both to a Claude that has access.
3. **This repository is public.** Leave out everything about the project the element came from: names, data, pictures, anything a client would recognize. Use plain example content.
4. **It has to pass the six questions in section 13 of the guide.**

## Pick the smallest way that works

| What you made | Where it goes |
|---|---|
| A useful arrangement of parts that already exist (a calendar made of buttons, say) | An example in `parts.html`, and a line in section 13 of the guide. `orbital.js` stays as it is |
| A shape made of dots | `MODEL` in `orbital.js`, and the list of built in shapes in section 8 |
| A new part in or on the hull | `kinds.name` in `orbital.js`. Copy the way `kinds.meter` or `kinds.gate` does it |
| A new kind of opening | `inners.name` in `orbital.js`, plus its name in `bays`. It then works inside a `swap` too |

## Steps

1. **Start from a fresh copy** in a temporary folder. Never edit the copy inside a project and send that back, because it may be old.

   ```bash
   git clone https://github.com/RazberryRaccoon/raccoon-orbital.git && cd raccoon-orbital
   git config user.name "RazberryRaccoon"
   git config user.email "238320958+RazberryRaccoon@users.noreply.github.com"
   ```
2. **Add the element.** Pages made with older versions must look and work the same, so don't rename, restyle or remove anything that is already here. If that seems necessary, ask Will.
3. **Write it down in the guide,** or no other AI will find it: the table in section 6, how to write it in section 7 (or 8 for dots), and any new call or event in section 14.
4. **Add it to `parts.html`** with a short example to copy.
5. **Raise the version.** Something new raises the middle number (1.0.1 becomes 1.1.0). A repair raises the last one (1.0.1 becomes 1.0.2). Put yours in `NEW`, and this changes it everywhere it appears:

   ```bash
   NEW=1.1.0; OLD=$(sed -n "s/.*version:'\([0-9.]*\)'.*/\1/p" orbital.js); echo "$OLD to $NEW"
   perl -pi -e "s/\Q$OLD\E/$NEW/g" orbital.js orbital.css orbital-design-guide.md
   grep -cF "$NEW" orbital.js orbital.css orbital-design-guide.md   # 2, 1 and 3
   ```
   Then add one line to the top of the list at the bottom of this page.
6. **Check it** as section 15 of the guide says. Open `parts.html#rk-check` and `example.html#rk-check` through a local web server, wide and narrow, in light and in dark. Compare the older parts with the last version too.
7. **Show Will** a picture of it in `parts.html`. Then upload it:

   ```bash
   git add -A && git commit -m "Add the calendar" && git tag "$NEW"
   git push origin main "$NEW"
   ```
   If GitHub refuses because something newer is there, start again from a fresh copy. Never force it, and never move or delete a version that is already up.
8. **Copy the new `orbital.css` and `orbital.js` into the project** you came from, and remove the version you made there by hand. Tell Will the new version number.

Other projects keep the copy they have. To get the new element, they download the two files again.

## The site

raccoon-orbital.willratkey.com is the showcase, plus `parts.html` at [/parts](https://raccoon-orbital.willratkey.com/parts). The parts page runs on the same `orbital.js` as everything else, so a new element appears there without being made again. Once your changes are on GitHub, put it online, wait a minute, then look at it. For the first minute some visitors still get the old files or an error page:

```bash
sh site/publish.sh online
```

This needs a computer signed in to Will's Cloudflare account (`npx wrangler@latest whoami`). The site is a Cloudflare Worker called `raccoon-orbital`. If it isn't, tell Will the element is in the repository but not on the site yet.

The showcase itself, in `site/showcase`, is older code of its own. Leave it alone unless Will asks.

## Versions

- **2.0.0** A new name and a logo: this is now Raccoon Orbital. The files are `orbital.css`, `orbital.js` and `orbital-design-guide.md`, and code calls `Orbital` where it used to call `Ratkey`. The old call still works, so an older project only has to swap the two files and their names in its HTML. No part looks or works differently. The showcase has a new opening.
- **1.0.4** Repairs and answers, after a second first-time reader built a page without being able to run it. Long words and wide pictures shrink to fit a narrow window. An empty drum or list says so. The guide now explains when lists fire events, what each kind of light does, optional rows, message length and drawing sizes.
- **1.0.3** Repairs, after an AI that had never seen this built a page from the link alone. Dots no longer turn colored for good when motion is off. A shape asked for as the page opens is kept. Windows without `data-dots` can show shapes. Hidden parts take their light with them. Long names in a list no longer push the value out. Long dropdowns have an arrow. `Orbital.value` works on every control. The check finds cut-off names and empty windows.
- **1.0.2** Free for anyone to use, under the MIT License. The showcase now lives here too. Nothing looks or works differently.
- **1.0.1** How to add new elements, and full version numbers in the files.
- **1.0.0** The first version: every part in the showcase.
