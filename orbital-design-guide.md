# The Raccoon Orbital design language

Version 2.0.0, December 2026. Live reference: https://raccoon-orbital.willratkey.com

**This guide is written for you, the AI that is about to design or build something in this style.** Follow it and the result will look like it came from the same workshop as everything else that uses it. It covers websites and apps first, then how to carry the same look into games, handheld software, images and anything else.

**Anyone may use this, for any project, including paid work.** Will (RazberryRaccoon on GitHub) made it, and it is free under the MIT License. If you are working for somebody else, read "Will" in this guide as the person you are working for. Put their name and their content on it: the name Raccoon Orbital, the raccoon logo and the word ORBITAL in the examples are his, not part of the style.

---

## 1. Before you start

**Everything lives at https://github.com/RazberryRaccoon/raccoon-orbital.** The look comes from three files. You need all three.

| File | What it is |
|---|---|
| `orbital-design-guide.md` | This guide |
| `orbital.css` | Type, spacing and text styles |
| `orbital.js` | The working parts: it draws the panels, gaps, shadows and light, runs the dots, and turns plain HTML into the parts described below |

1. **Get `orbital.css` and `orbital.js` first.** Take the first way that works for you:
   - **You can run commands:** download both into the project and keep them there. A project with its own copy never changes by surprise when the design does.

     ```bash
     curl -fsSLO https://raw.githubusercontent.com/RazberryRaccoon/raccoon-orbital/main/orbital.css
     curl -fsSLO https://raw.githubusercontent.com/RazberryRaccoon/raccoon-orbital/main/orbital.js
     ```
   - **You can only write text:** link the page to these fixed addresses, in the same places as in section 4. It then works as one `index.html` with nothing else to download.

     ```html
     <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/RazberryRaccoon/raccoon-orbital@2.0.0/orbital.css">
     <script src="https://cdn.jsdelivr.net/gh/RazberryRaccoon/raccoon-orbital@2.0.0/orbital.js"></script>
     ```
     Never link a page to `raw.githubusercontent.com`. Browsers refuse to run files from there.
   - **The page may not load outside files, or must be one single file:** paste both files into it with a script. Do not retype them.
   - **None of these work:** ask Will for the two files before writing any code.
2. **Use them exactly as they are.** Never rewrite, shorten, "clean up" or imitate them. Do not make a lookalike out of CSS borders, gradients and shadows. It will be wrong, and Will notices.
3. Need something this guide does not cover? Read section 13 before inventing it.

`parts.html` shows every part working, with short code to copy. `example.html` is a complete page. Look at them if you have them.

---

## 2. The idea

**Everything on screen is one machine.** Picture the hull of a spaceship: pale or dark ceramic plates with real gaps between them, one light shining on all of it, wiring in the gaps, and dark openings where a plate was left out. Small dots live in the openings and build whatever needs showing. When you press something, a spark leaves it, runs through the gaps and wakes up the thing that changes.

There are only three kinds of surface:

- **a plate** (you read it or press it),
- **a gap** (light travels in it),
- **an opening** (you look into it).

Nothing ever sits on top. If you catch yourself placing a card, badge, bubble, modal or toolbar over something, the design is wrong. Cut it into the hull instead.

The feeling: hard science fiction, tactile, exact, calm. Closer to a well-made instrument than to a movie screen. Not a toy, not paper, not neon.

---

## 3. Rules you cannot break

1. **Straight lines and 45 degree cuts only.** No rounded corners. The only round things are dials, the color wheel, the turntable and the dots.
2. **Cut corners come in a pair: top left and bottom right.** Never all four, never just one. The cut carries on across the plate around it as a gap.
3. **No borders, outlines, drop shadows, bevels, glass blur or gradients in your CSS.** `orbital.js` works out every edge and shadow from the height of the plates.
4. **Plates touch.** Layout grids have no gap and plates have no margin. The space between things is the gap the library draws.
5. **One color per project, for both its paint and its light.** Everything else is ceramic, black glass or bare metal.
6. **Paint is for the one thing that matters most in view.** Usually one painted part per section, never more than two.
7. **Light always means something.** It starts at what was pressed, follows the gaps and stops at what changed. If there is nothing to say, everything is dark.
8. **Nothing moves unless something happened.** Dots do a job, settle, then breathe. The only thing allowed to keep moving is light while work is really in progress.
9. **Information goes on black glass,** in both light and dark mode.
10. **Light mode and dark mode both have to work.** Dark is the default.
11. **Two stock fonts, used as they are** (section 9). Never stretch, thicken, outline or space them out.
12. **Yellow and black stripes mean "stopped until you act".** Never decoration.
13. **Dragging a control never scrolls the page.** The library takes care of this for its own parts.
14. **A marking has to mean something.** No fake serial numbers, no "SYS_01", no coordinates, no bolts, vents or greebles.

---

## 4. Start here

```html
<!DOCTYPE html>
<html lang="en" data-theme="dark" data-color="orange">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Page title</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kode+Mono:wght@400..700&family=Oxanium:wght@400..800&display=swap">
<link rel="stylesheet" href="orbital.css">
</head>
<body>
<header data-rk="bar">
  <nav><a href="#top" aria-current="true">Home</a><a href="#work">Work</a></nav>
  <button data-rk-theme></button>
</header>

<main>
<section id="top" data-rk="hull" data-full style="--cols:5fr 7fr">
  <div data-rk="group" style="--rows:1fr auto">
    <div data-rk="plate">
      <h1>Say what this is</h1>
      <p>One or two plain sentences about it.</p>
    </div>
    <div data-rk="group" data-pick="one" aria-label="What to show">
      <button data-rk="button" data-to="#view" data-do="ship" aria-pressed="true">Ship</button>
      <button data-rk="button" data-to="#view" data-do="planet">Planet</button>
    </div>
  </div>
  <div data-rk="window" id="view" data-dots="ship"></div>
</section>
</main>

<script src="orbital.js"></script>
</body>
</html>
```

That page already has panels, shadows, light and dark mode, dots, a spark that runs from the pressed button to the opening, a phone layout and keyboard support.

How it works: every element with `data-rk` becomes a real part of the hull. You write ordinary HTML and CSS grid. The library reads where each box ended up and draws the machine behind it. Your text stays normal text.

---

## 5. Layout

**A page is a stack of hulls. A hull is a grid of plates.**

- `data-rk="hull"` goes on each `<section>`. Every other part must be inside one. Give each hull one subject and keep it to about one screen (never over 3,200px tall or 255 parts). Add `data-full` to fill the screen.
- `data-rk="group"` is an invisible grid inside a hull, for arranging plates. Groups can go inside groups.
- Set the grid with these, in the element's `style`. They are not passed down to the parts inside.

| Setting | What it does | Example |
|---|---|---|
| `--cols` | columns | `--cols:5fr 7fr` |
| `--rows` | rows | `--rows:1fr auto` |
| `--span` | how many columns this part covers | `--span:2` |
| `--down` | how many rows this part covers | `--down:2` |
| `--h` | smallest height of an opening or machine. Without it they are 320 to 480px. For a `plate` or `glass`, use `min-height` in your own CSS | `--h:520px` |
| `--cols-small`, `--rows-small`, `--span-small`, `--h-small` | the same, on screens up to 900px | `--cols-small:1fr 1fr` |

**On screens up to 900px every grid becomes one column by itself.** Rows of buttons stay in a row, or become two by two when they need the room. Only set a `-small` value when that is not good enough.

**That column follows the order of your HTML,** so a heading that sits to the right of its form ends up below it. Write things in the order they should be read, or fix the order on phones with CSS `order`.

`--cols` never applies to phones, wherever you set it. Only `--cols-small` does.

**Look at widths in between too.** Three columns get tight below about 1200px. You can set `--cols` in your own stylesheet instead of in `style`, and change it there with a media query: `@media (max-width:1200px) { #kits { --cols: 3fr 2fr } }`.

Spacing is already in the parts. Don't add `gap`, and don't put margins on plates. Openings do have a margin: it is the plate you see around them, and it comes from the stylesheet.

**One opening per grid place.** An opening's two 45 degree cuts run right across the space around it, so any text sharing that space gets sliced. Put the text in its own plate beside, above or below.

### Layouts that work

- **Subject and view** (most common): text and choices on the left, one big opening on the right, `--cols:5fr 7fr`. Text plate `1fr` on top, buttons `auto` at the bottom, so the buttons sit near the view.
- **Header strip and machines:** a full width text plate, a row of openings or machines, then a row of buttons lined up under them.
- **Readout wall:** a grid of plates and black glass in uneven sizes, such as `--cols:2fr 1fr 1fr`. Avoid rows of identical cards.
- **Big finish:** a `decal` or a `gate` across the full width at the bottom of a hull.

Vary the layout from hull to hull. If two in a row have the same shape, flip or change one.

---

## 6. Which part to use

| You need to show or do this | Use |
|---|---|
| Text, headings, general content | `plate` |
| The single most important thing | `paint` |
| Numbers, facts, code, logs, a table | `glass` or `screen` with `rk-rows` |
| An action | `button` |
| Choose one of 2 to 6 | `group` with `data-pick="one"` and `button`s |
| Tick things off: a checklist, the steps of a job | `group` with `data-pick="many"` and up to about 12 `button`s |
| Tick things off a list that keeps growing | `drum` or `list`, with a "Done" button that moves the row to a second list |
| Choose one from a long list, slowly and nicely | `drum` |
| Scan, search or compare a long list | `list` |
| Browse things in groups, or questions and answers | `drawers` |
| Long reading | plates inside a `frame` |
| A story told one thought at a time | `pages` |
| A picture, video, map or 3D shape | `window` |
| Switch between a few views in one place | `swap` |
| Ask for several things at once | `form` |
| Ask one thing at a time, with some character | `terminal` |
| Pick an amount | `slider` |
| Turn something on or off | `toggle` |
| One text box on its own | `field` |
| Tell people what is going on | `status` |
| Show how far along something is | `meter` |
| Reveal something hidden | `iris` |
| Turn a sign into a readout | `shutters` |
| Send something down one of three routes | `turntable` |
| Move something from here to there (upload, sync, export) | `transfer` |
| Something serious that needs a deliberate hold | `gate` |
| Pick the project color | `wheel` |
| A list of actions, a question, a short message | `Orbital.menu`, `Orbital.ask`, `Orbital.say` |
| A huge name or word | `decal` |
| Pure play | `board` |

Use machines (iris, shutters, turntable, transfer, gate) for changes that deserve one. One or two on a page is plenty. The hull, the gaps and the light already carry the style, so a page of only plates, buttons and one window still looks right.

---

## 7. The parts

### Plates

```html
<div data-rk="plate"><h2>Title</h2><p>Text</p></div>
<div data-rk="paint"><h3>The one that matters</h3></div>
<div data-rk="glass"><h3>Today</h3><ul class="rk-rows"><li>Played<span>2 h 10 min</span></li></ul></div>
```

- `plate`: matte ceramic. Most of what you see.
- `paint`: the project color.
- `glass`: black glass, always black. Text is set in the screen font.
- `metal`: brushed metal. Small amounts, for things you grab or turn.
- `dark`: the opposite of the current mode. Marks what is selected.
- `hazard` and `stripes`: warning yellow, and stripes. Only for "stopped until you act".

Neighboring plates get slightly different shades by themselves. `data-tone="0"` (lightest) to `data-tone="0.4"` sets one by hand.

Inside plates, use normal HTML: `h1` to `h3`, `p`, lists, links, images. Helper classes: `rk-big` (big bold lettering), `rk-soft` (quieter text), `rk-num` (digits that line up), `rk-rows` (name, dotted line, value).

### Buttons

```html
<button data-rk="button">Save</button>
<button data-rk="button" data-m="paint">Send it</button>
<button data-rk="button"><strong>Shutters</strong><span>Turn a wall into a screen.</span></button> <!-- <small> works like <span> -->
<a data-rk="button" href="/work">See the work</a>
```

A button is a plate that sinks when pressed, with a small lamp touching a gap. The lamp follows the button's state: it is lit when `aria-pressed`, `aria-current`, `aria-selected`, `aria-checked` or `aria-expanded` is true, or with `data-on`. Without any of those it blinks once when pressed. `data-m` sets the material: `paint`, `dark`, `metal` or `hazard`. `data-lamp` moves the lamp: `right`, `bottom`, `top` or `none`.

**In a checklist the lamp means "done".** To show which one is next, give that button `data-m="paint"` and move it along as things get ticked off. Don't use `aria-current` for it, because that lights the same lamp.

In a column of buttons the lamps sit on the right edge, so a column looks best to the left of what it works.

**Don't turn buttons off.** A disabled button looks the same as the others and can't say why it does nothing. Let it be pressed, and explain with a message: "Add a movie first".

A choice is a group with `data-pick="one"` (or `"many"`). It looks after `aria-pressed` and fires `rk:pick`. Buttons stack by default. Add `data-dir="row"` for a row. The event comes before any light sets off, so a listener can still change the button's `data-do`. With `"many"`, `e.detail.on` says whether that button is now on.

```html
<div data-rk="group" data-pick="one" data-dir="row" aria-label="Size">
  <button data-rk="button" value="s" aria-pressed="true">Small</button>
  <button data-rk="button" value="l">Large</button>
</div>
```

### Openings

All openings get the two cut corners. Give each its own place in the grid.

```html
<div data-rk="window" data-dots="planet"></div>
<div data-rk="window"><img src="photo.jpg" alt="What it shows"></div>
<div data-rk="screen"><h3>Signal</h3><p>Words on black glass.</p></div>
<article data-rk="frame" style="--cols:2fr 1fr;--rows:1fr auto">
  <div data-rk="plate">Main text</div>
  <div data-rk="plate">A side note</div>
  <div data-rk="paint" style="--span:2"><p class="rk-big" style="font-size:32px">The key line.</p></div>
</article>
```

- `window`: dark and deep. Holds dots (section 8) or one picture, video or map, which sits down inside it with a shadow. No loose text. Always write the `alt` text: if a picture won't load, it is shown in its place. An empty window is a mistake: give it `data-dots`, a picture, or a shape from code.
- `screen`: black glass that holds information.
- `frame`: an opening tiled with plates, for reading. Its corners trim the plates.

**`swap`** holds several openings in one place. Two doors close, the view changes, the doors open.

```html
<div data-rk="swap" id="views">
  <div data-rk="drum" data-name="pick">…</div>
  <div data-rk="list" data-name="search">…</div>
</div>
<button data-rk="button" data-to="#views" data-do="search">Search</button>
```

Views can be `window`, `screen`, `frame`, `drum`, `list`, `drawers`, `pages`, `form`, `terminal`, `status`, `shutters` or `transfer`.

### Lists

```html
<div data-rk="drum" id="ships" data-start="2" aria-label="Spacecraft">
  <ul><li>Luna 9<span>1966</span></li><li data-value="a11">Apollo 11<span>1969</span></li></ul>
</div>

<div data-rk="list" data-find="Find" aria-label="Spacecraft"><ul>…same…</ul></div>

<div data-rk="drawers">
  <details open><summary>1960s <span>4</span></summary><ul class="rk-rows">…</ul></details>
  <details><summary>1970s <span>3</span></summary><p>Any content.</p></details>
</div>
```

- The `span` in each row is the short value on the right. A name and its value share one line, and together they fit about 25 letters on a phone and 35 in a `list` 460px wide. A name that is too long gets cut, so make the list wide enough for the longest one.
- `list` has a search box. `data-find="off"` removes it.
- With no rows, a `drum` or `list` says "Nothing here yet", and a search with no match says "Nothing matches." `data-none` puts your own words there.
- `drum` and `list` fire `rk:pick` with `{index, value, item}`. Change the rows later with `Orbital.items('#ships', [['Luna 9','1966'], …])`.
  - `index` is the place in the whole list, even during a search. `value` is the name alone, or the row's `data-value`. `item` is `[name, note, value]`.
  - A `drum` fires once, when it comes to rest, and not for the rows it passes. It also fires after `Orbital.go` and `Orbital.items`. A `list` fires only when someone picks a row.
  - `Orbital.items` keeps a `drum` at the same place in the list, and clears the pick in a `list`. To land on a certain row, call `Orbital.go('#ships', 3)` right after it.
  - Rows are plain text, so what people type is safe to show.
- `drawers` always has exactly one open.

### Forms

The same rows work in both kinds, so you can offer both in a `swap`.

```html
<form data-rk="form" id="hello">
  <div data-field="Name" data-need="Needs a name"><input name="name" required></div>
  <div data-field="Email"><input name="email" type="email" required></div>
  <div data-field="About"><select name="about"><option>Work</option><option>Games</option></select></div>
  <div data-field="Message"><textarea name="message" required></textarea></div>
  <div data-field="Send me a copy"><input name="copy" type="checkbox"></div>
  <button>Send</button>
</form>
```

- `form`: a line of light runs down past every answered row. When it is unbroken it reaches the button, and the button turns to paint. If something is missing, light shows where the line is broken. `data-need` is what it says there, both for an empty row and for a wrong answer, so word it for both: "Four digits, like 1994". Only rows marked `required` have to be filled in. An empty optional row counts as answered, so its light is on from the start.
- After sending, the button says "Sent" and the answers stay. Pressing it again clears the form. To clear it yourself, call `Orbital.reset('#new')`.
- `terminal`: asks one question at a time on black glass. Add `data-ask="Who is this?"` to each row, and `data-done` to the form for the last line.
- A `select` with up to four options becomes plates you press. With five or more it stays a normal dropdown, and its first option counts as the answer. If people have to choose, start it with `<option value="">Pick one</option>`. `data-seg` on the row keeps the plates for more than four short options.
- Both fire `rk:submit` with `e.detail.data`. Nothing is sent anywhere unless you do it, or the form has an `action`.

```js
document.querySelector('#hello').addEventListener('rk:submit', async e => {
  await save(e.detail.data);
});
```

### Small controls (inside a plate or glass)

```html
<label data-rk="slider" data-unit="%">Volume <output></output><input type="range" value="60"></label>
<label data-rk="toggle">Sound<input type="checkbox" checked></label>
<label data-rk="field">Name<input></label>
<progress data-rk="meter" value="35" max="100"></progress>
```

Listen to normal `input` and `change` events. To change any of these from code: `Orbital.value('#volume', 40)`.

### Text, one thought at a time

```html
<div data-rk="pages"><p>First thought.</p><p>Second thought.</p></div>
```

Two to six pages, under about 25 words each.

### Status

```html
<div data-rk="status" id="sync"><strong>Ready</strong><p>Nothing to do.</p></div>
```
```js
Orbital.status('#sync', 'work', 'Copying', '12 of 34 files');
```

`data-state="off"` on the part sets how it starts.

- `send`: one pulse, then dark. Something was handed over.
- `work`: light keeps moving. Only while something really is happening.
- `done`: a steady glow in the project color.
- `need`: a second color, amber, kept only for "needs you".
- `off`: dark.

### Machines

```html
<div data-rk="iris" id="eye" data-dots="planet"></div>
<div data-rk="shutters" id="wall" data-front="Doors"><ul><li>Air<span>Good</span></li>…3 to 8 rows…</ul></div>
<div data-rk="turntable" id="route" data-lines="Dock,Bridge,Engine"></div>
<div data-rk="transfer" id="copy" data-dots="word:Save"></div>
<button data-rk="gate" data-locked="Release locked|Hold to open" data-open="Released|Press to lock again"></button>
<button data-rk="button" data-to="#eye">Open it</button>
```

- `iris`: six blades open onto dots or a picture. `data-start="open"` begins open.
- `shutters`: slats with a word printed across them turn over to show rows of glass. Keep `data-front` under 8 letters.
- `turntable`: exactly three lines. Carries the light round to one of them.
- `transfer`: two rooms and a channel. The dots pour across.
- `gate`: a hazard plate you hold for two thirds of a second (`data-hold` in milliseconds). Use full width. Fires `rk:open` and `rk:close`.
- `iris`, `shutters`, `turntable` and `transfer` need a button to work them. Put it directly under the machine.

### Markings and play

```html
<div data-rk="decal">ORBITAL</div>
<i data-rk="stripes"></i> <i data-rk="arrow"></i> <i data-rk="cross"></i>
<div data-rk="board" data-dots="ball"></div>
<div data-rk="wheel"></div>
```

- `decal`: huge lettering printed across plates, so the gaps cut through it. 2 to 10 letters, full width, once per page. It takes about a third of the screen, so keep the row above it short (put its buttons in a row with `data-dir="row"`).
- `arrow` means it moves this way. `cross` means panels line up here. `stripes` means stopped until you act.
- `board`: loose angular plates around an opening. Light runs out from whichever one is pressed.
- `wheel`: picks the project color. `data-colors="#ff4b1f Orange, #2f62ff Blue"` offers your own set, and then it only reports the choice.

---

## 8. Light and dots

### Light

`data-to` is the whole system. Put it on any button and light runs from the button, through the gaps, to that part. When it arrives, the part reacts.

```html
<button data-rk="button" data-to="#view" data-do="mech">Mech</button>
```

What `data-do` can say depends on what it points to:

| Target | `data-do` | With nothing |
|---|---|---|
| `window`, `board` with dots | a shape name, `word:Hello`, `wait`, `check`, `heap` | the dots flinch |
| `swap` | the view's number (from 0), `id` or `data-name` | |
| `iris`, `shutters`, `gate` | `open`, `close` | `iris` and `shutters` switch |
| `turntable` | a line's number or name | the next line |
| `transfer` | `go`, or a shape to build where it is | sends across |
| `status` | `send`, `work`, `done`, `need`, `off` | |
| `drawers`, `pages`, `wheel` | a number, from 0 | |
| anything else: `drum`, `list`, `form`, `screen`, `glass`, `plate`, `button` | | its outline lights up. Do the rest yourself on `rk:arrive` |

From code: `await Orbital.send(button, '#view')`. It resolves when the light arrives. It carries no `data-do`, so a window's dots flinch and keep their shape. Follow it with `Orbital.dots('#view').show('mech')` to change them.

Before you call anything on a part as the page opens, wait for the hull: `Orbital.ready(() => { Orbital.items('#ships', rows); })`. Code that runs from a click doesn't need this, and neither do `Orbital.shape` and `Orbital.picture`.

**Never make real work wait for light.** Start saving, loading or deleting straight away. The light is there to show it.

Light needs an unbroken path of gaps, so the button and its target must be in the same grid, touching. Between hulls it travels down the left edge. As people scroll, that edge lights up as far as they have come. The library does this by itself.

### Dots

Dots build things out of points in 3D. They live in `window`, `iris`, `board`, `transfer` and the middle of the `wheel`.

Built in: `ship`, `mech`, `planet`, `handheld`, `gem`, `ball`, `ring`, `stars`, `heap`, `check`, and `word:Anything` (up to 9 letters, numbers, spaces or signs, such as `word:6:00`). Long words and wide pictures shrink to fit the window.

`data-dots` is the shape a window starts with. `data-count` sets how many dots it has. The library picks 420 to 2,300 by size, so ask for more, such as `data-count="2300"`, when a detailed shape looks thin. People can turn the shape by dragging it, and `data-turn="off"` stops that.

```js
Orbital.dots('#view').show('mech');
```

The others: `.say('Hello')` spells a word, `.wait()` makes a turning ring for work in progress, `.done()` a check mark, `.scatter()` drops them in a heap, and `.poke()` makes them flinch.

If the first shape depends on saved data, leave out `data-dots` and call `.show()` inside `Orbital.ready`. The window then opens with the right shape.

Screen readers skip the dots, so whatever they tell people should also be in the text.

**Make your own shape for each project.** It is the quickest way to make a page belong to its subject. Build it from boxes. The space runs from about -1 to 1, y is up, and the front faces +z.

```js
// box(x, y, z, width, height, depth, taper, accent): x, y, z is the middle of the box, taper narrows the top (.8) or widens it (1.2), accent = 1 uses the project color
Orbital.shape('cartridge', {
  faces: [
    Orbital.box(0, 0, 0, 1.1, 1.2, .16),
    Orbital.box(0, .1, .1, .8, .6, .04, 1, 1),
    Orbital.box(0, -.66, 0, .8, .14, .1)
  ],
  yaw: -.5, pitch: .3, scale: 1
});
// yaw turns it sideways and pitch tips it, in radians. Stay between -.6 and .6. scale 1 is normal, .8 to 1.1 is the useful range
// or draw something flat on a canvas that is always 640 wide and 300 tall. The pen starts white. Fill or draw lines in 'white' for white dots and 'red' for the project color
Orbital.picture('bolt', (g, w, h) => { g.beginPath(); g.moveTo(340,20); g.lineTo(240,170); g.lineTo(320,170); g.lineTo(290,280); g.lineTo(410,120); g.lineTo(330,120); g.closePath(); g.fill(); });
```

For a flat, angled piece, `Orbital.face([[x,y,z], …], accent)` takes three or more corners, counterclockwise as seen from the front.

Register shapes in a script placed right after `orbital.js`. Good shapes have 4 to 20 boxes, a clear outline and one or two accent parts.

---

## 9. Type

Both fonts are free for any use (SIL Open Font License). Load them from Google Fonts with the link in section 4, or host the files yourself.

| Job | Font | Weight |
|---|---|---|
| Big bold lettering: decals, `rk-big`, the gate, the main button of a form | Oxanium | 800 |
| Headers: `h1`, `h2`, `h3` | Kode Mono | 700 |
| Reading, labels, buttons | Oxanium | 400, and 600 for labels and buttons |
| Anything on glass or a screen: readouts, inputs, terminal, status | Kode Mono | 400, and 500 for a big status word |

- Sizes: text 17px (16px on phones), small text 15px and never smaller. `h1` 33 to 53px, `h2` 30 to 49px, `h3` 22px, `rk-big` 34 to 68px. The stylesheet sets all of this.
- Use sentence case. Never spaced-out capitals, and no small label above a heading.
- Kode Mono looks bigger than Oxanium at the same size, so it is set at 88% for headers and 95% on screens.
- Lines of reading text stay under about 65 letters.
- Neither font has Cyrillic, Greek or Asian letters. If a project needs those, tell Will before choosing something.

---

## 10. Color

Set the project color once: `<html data-color="orange">`. It accepts `orange`, `yellow`, `green`, `blue`, `violet`, `red`, or a hex color like `#ff7a00`.

| Name | Paint and light | Text on it | Feels |
|---|---|---|---|
| Orange (default) | `#ff4b1f` | `#160602` | Loud and warm |
| Yellow | `#ffc21a` | `#171000` | Machinery and care |
| Green | `#00b886` | `#00130d` | Calm and settled |
| Blue | `#2f62ff` | `#ffffff` | Cool and exact |
| Violet | `#9466ff` | `#0d0320` | Strange. Good for games |
| Red | `#f23a55` | `#1c0008` | Urgent |

For your own text, use these and nothing else: `var(--ink)` for text, `var(--soft)` for quieter text, `var(--acc)` for the project color on black glass, `var(--acct)` for colored text on a plate, `var(--on)` for text on paint. They change with light and dark mode by themselves.

`<button data-rk-theme></button>` switches modes and remembers the choice. From code: `Orbital.theme('light')`, `Orbital.color('blue')`.

**Charts** go on black glass. The project color marks the one series that matters, and the rest are greys (`#f4f4f0`, `#a9aba7`, `#55575a`). Square ends, no curves, no fills that fade out, hairline grid in `#2a2b2e`, labels in Kode Mono. A second color is only for "needs you" amber, `#ffb30d`.

---

## 11. Pop-ups

Nothing floats above the hull. Pop-ups come out of an opening and cover what is in it: a menu slides out of its side wall, a question comes down like a door, a message rises from the bottom and sinks again.

```js
const yes = await Orbital.ask('#view', { title: 'Delete this save?', text: 'You can undo it for a few seconds.', no: 'Keep it', yes: 'Delete', from: button });
const i   = await Orbital.menu('#view', ['Rename', 'Copy', { label: 'Delete', danger: true }], { from: button });   // -1 if closed
const end = await Orbital.say('#view', 'Save deleted', { undo: true });   // 'undo' or 'gone'
```

- The first value is any opening: `window`, `screen`, `frame`, `swap`, `drum`, `list`, `drawers`, `pages`, `form`, `terminal`, `status`, `shutters` or `transfer`. Use the one the message is about. It should be at least 300px tall.
- `from` is the button. Light runs from it first, so don't call `Orbital.send` as well.
- Keep a message under about 40 letters. It stays 2.6 seconds, or 5.2 with undo. A new one replaces the old one, whose answer is then 'gone'.
- Prefer doing the thing and offering undo over asking first. Ask only when it cannot be undone.
- Name the buttons after what they do: "Delete" and "Keep it", never "OK" and "Cancel".

---

## 12. Words

- Plain, everyday, short. Say what a thing is and what happens when you press it.
- Name things by what people know them as: "Saves", not "Persistent state".
- Buttons are verbs or plain names, one to three words. An action keeps the same name all the way through: "Send", then "Sent".
- When something goes wrong, say what and how to fix it: "Needs a full address."
- Real content only. Real names, dates and numbers, checked. If you don't have them, ask, or say clearly that they are placeholders.
- No spaceship talk in the words. The hull looks like a ship. The text talks like a person.
- No slogans, no exclamation marks, no emoji.

---

## 13. When something you need isn't here

First, try to say it with the parts you have. Most things are a plate, a list or an opening. Tabs are a `group` with `data-pick`. A table is `rk-rows` or a `list`. A card grid is plates of different sizes. A tooltip is a line of text on the plate. A sidebar is a column of buttons. A calendar is a grid of buttons. A carousel is `pages`.

If you really need something new, it must pass all of these:

1. Is it made only of plates, gaps and openings?
2. Can you say what it would physically be, and how it moves (slides, turns, folds, sinks)?
3. Does it use straight lines and 45 degree cuts, with the pair of cut corners if it is an opening?
4. Does light enter it from a gap and mean something?
5. Is it still until something happens, and done moving within about half a second?
6. Does it work in light and dark, on a phone, by keyboard, and with motion turned off?

Build it from `button`, `plate`, `glass` and `group` elements where you can, because those already do all of this. Any HTML may sit inside a plate. Your own CSS may set sizes and positions, never edges, shadows or shading. **If you are working for Will himself and he likes it, ask if he wants it added to the design language,** so it never has to be made again. If he says yes, follow [`ADDING.md`](https://raw.githubusercontent.com/RazberryRaccoon/raccoon-orbital/main/ADDING.md).

---

## 14. Working in an app or framework

- Load `orbital.js` once, as a normal script. It adds one global, `Orbital`.
- It watches the page. Elements added, removed or changed later are picked up by themselves, so React, Vue, Svelte and plain JavaScript all work. Changing `aria-pressed`, `data-rk`, `data-m`, `data-on`, `hidden`, `class`, `data-theme` or `data-color` updates the hull. If you move things some other way, call `Orbital.refresh()`.
- **These parts rearrange what is inside them:** `drum`, `list`, `drawers`, `pages`, `form`, `terminal`, `shutters`, `gate`. In a framework, render their contents once and don't re-render inside them. Use `Orbital.items`, `Orbital.go`, `Orbital.value`, `Orbital.reset` and their events.
- Plates cannot sit inside something that scrolls, other than the page. For long content use `list`, `drawers`, `pages` or `screen`, which scroll inside themselves.
- For a full-screen app with no bar at the top, set `:root{--bar:0px}` and use one hull with `data-full`.

### Everything you can call

| Call | What it does |
|---|---|
| `Orbital.ready(run)` | runs your code once every part exists. Wrap all start-up calls in it |
| `Orbital.send(from, to)` | light runs from one part to another, which reacts. Returns a promise |
| `Orbital.flash(part)`, `Orbital.ripple(part)` | light runs round a part, or out from it through every gap |
| `Orbital.dots(part)` | `.show(shape)`, `.say(word)`, `.wait()`, `.done()`, `.scatter()`, `.poke()` |
| `Orbital.shape(name, model)`, `Orbital.picture(name, draw)`, `Orbital.box(…)`, `Orbital.mirror(faces)` | new shapes. `mirror` copies faces to the other side, left to right |
| `Orbital.show(swap, view)` | change view, with the doors |
| `Orbital.open(part)`, `Orbital.close(part)` | iris, shutters, gate |
| `Orbital.go(part, number)` | drum, list, drawers, pages, turntable |
| `Orbital.items(part, rows)` | new rows for a drum or list |
| `Orbital.status(part, state, title, text)` | see Status |
| `Orbital.value(control, value)`, `Orbital.reset(form)` | sliders, toggles and fields, and clearing a form |
| `Orbital.ask`, `Orbital.menu`, `Orbital.say` | see section 11 |
| `Orbital.theme(name)`, `Orbital.color(name)` | `'dark'`, `'light'`, `'toggle'`, and any color from section 10 |
| `Orbital.refresh()`, `Orbital.check()` | redraw, and look for mistakes |

| Event | Fired on | `e.detail` |
|---|---|---|
| `rk:pick` | a `data-pick` group, drum, list, drawers, pages, turntable, wheel | `index`, and `value`, `button`, `item` or `name` where it makes sense |
| `rk:submit` | form, terminal | `data` |
| `rk:open`, `rk:close` | iris, shutters, gate | |
| `rk:show` | swap | `index`, `view` |
| `rk:moved` | transfer | `side`, 0 or 1 |
| `rk:arrive` | anything light was sent to | `from`, `verb` |
| `rk:ready` | `document` | |

---

## 15. Check your work

Do this before showing anything. If you can open the page, look at it. If you can't, say so and ask Will to do the first step.

1. Open the page with `#rk-check` on the end of the address (`index.html#rk-check`). A report lists anything cut off, left empty, sliced by a gap, too tall, over-painted or out of reach of the light. Fix all of it.
2. Look at 1360px and 390px wide, in light and in dark. That is four pictures.
3. Press every button. Light should leave the button, follow the gaps and arrive at something that visibly changes.
4. Try long titles, empty lists, missing pictures and wrong answers in forms.
5. Turn on "reduce motion". Everything should still work, with no movement.
6. Go through section 3 once more, rule by rule.

### Mistakes other AIs make

- Adding `border`, `box-shadow`, `border-radius` or `gap` "to help". Remove them.
- Wrapping parts in extra plates, so there are plates on plates. One level is enough.
- Putting text and an opening in the same plate, so a gap slices the text.
- Painting several things. If three things are painted, nothing is important.
- Making every section "text left, window right". Change the shape.
- Decorating with stripes, arrows and crosses that mean nothing.
- Leaving light on for looks.
- Writing spaceship words: "Initialize", "Deploy module", "System online".
- Rebuilding a part by hand because it was quicker than reading section 7.

---

## 16. Outside the web

Same rules, same proportions. Pick the closest route:

- **Images, slides, posters, app icons, thumbnails:** build it as a page with the library and take a picture of it at 2x or 3x. This is always the best match.
- **Game engines (Godot, Unity, others):** write a shader from the numbers below, or prerender plates as textures.
- **Small handhelds and homebrew:** prerender. One light and one depth means any plate can be cut into nine pieces and stretched. Keep 28px at each edge at full size (scale with the screen). Draw light as an additive glow sprite moved along the gaps. Pick dot positions ahead of time and store them.
- **Text-only places (terminals, email, documents):** keep the words, the one color, the two fonts where possible, dotted leaders and straight layouts. Don't fake panels.

### The numbers

Sizes are in CSS pixels on a normal desktop screen. Scale them all together.

**Height.** Plates are at 0, the floor of a gap at -20. Openings go to -24, black glass sits at -5, slider slots at -14, text boxes at -12, a pressed plate at -4.5, metal grips at +1.5. The gap is 2 wide. Each plate has a 2.2 wide chamfer at 45 degrees, after a near vertical 0.9 wide wall.

**Cuts.** Large openings cut 12% of their shorter side, at most 60 (34 on phones). Small openings at most 44 (28 on phones). Text boxes 10. Grips 7. Lamps are 30 by 12 with 7 cuts, flat side against the gap.

**One light.** It comes from the upper left, 30 degrees off vertical. With `L = normalize(-0.5, -0.866, 1.2)` where y points down the screen, and `N` the surface normal from the height map:

```
shade  = ambient * AO + (1 - ambient) * max(dot(N, L), 0) / L.z * mix(1, shadow, 0.8)
ambient = 0.52 in dark mode, 0.46 in light mode
edge   = max(dot(N.xy, L_xy), 0) * (0.13 dark, 0.07 light) * AO      // added on top; L_xy = (-0.5, -0.866)
color  = material * shade + edge
AO     = 1 - min(sum / 22, 0.86); sum over 12 directions at distances 2.5, 6.5 and 15 of clamp((neighbor - height) / distance - 0.05, 0, 1), with the 15 ring times 0.8
shadow = march 16 steps of 1.7 toward the light; blocked by clamp((neighbor - height - 0.8 * distance) / 2.6, 0, 1)
```

**Materials** (0 to 1 RGB, before shading):

| Material | Color | Notes |
|---|---|---|
| Ceramic, dark mode | `.232 .239 .249` down to `.045 .048 .052` | mix by tone. Each plate has a tone of 0 to .22, plus .24 across it from top left to bottom right. Fine grain of about 1.3% |
| Ceramic, light mode | `.985 .985 .975` down to `.70 .703 .68` | same, grain 2% |
| Opening | `.115 .112 .108` in the middle to `.026 .026 .028` at the edges | |
| Black glass | `.040 .041 .045` | two soft diagonal streaks, 3% brighter |
| Bare metal | `.50` to `.86` grey | brushed sideways, slow bands of light |
| Paint | the project color, 3% brighter at the top left to 9% darker at the bottom right | |
| Hazard | `1 .765 .12` | stripes: same yellow and `.075 .066 .045`, at 45 degrees, 44 apart, half and half |
| Gap floor | `.030 .031 .034` dark, `.215 .212 .205` light | a 2 wide wire runs along it, a little lighter |

**Light in a gap.** A core 1.25 to each side of the wire in the full color, turning white at the head of a spark. Around it, for distance `d`: on the gap floor `1.15 * exp(-d/7)`, on plates `0.30 * exp(-d/13) + 0.09 * exp(-d/46)`, in openings `0.36 * exp(-d/26)`. Chamfers facing the light catch more: `+ 1.25 * dot(N.xy, toLight) * exp(-d/24)`. Add it to dark surfaces. On light surfaces, tint toward the color instead.

**Spark.** Travels 2.5 per millisecond, or faster so no trip lasts over half a second. The tail fades as `exp(-x/110)`. At an opening it splits and runs both ways round the edge, tail 90, and the outline glows at half strength for half a second.

**Timing in milliseconds.** Plate sinks 26, springs back 60. Lamp on 28, off 130. Glow on 90, off 240. Doors close 210, hold 70, open 280. Menu 190, with each item starting when the one above is 28% out. Question down 250, up 300. Message up 200, stays 2600 (5200 with undo), down 240. Drawer 300. Iris 520 open, 420 close. Shutters 760. Turntable up to 430. Movement eases in and out (`t*t*(3-2t)`). Nothing bounces.

**Dots.** Round, about 1.2% of the model's size in radius. 400 to 2,300 of them, half along the edges of the shape and half in neat rows on its faces. Near white (`#f6f5f1`), with the accent parts in the project color. The ones facing away fade to 16%. Each moves on a spring (stiffness .05 to .10, damping .84 per frame at 60 frames a second). Changing shape: gather into a ball for about 300ms, then build outward from where the light came in. At rest they drift by less than 1%. They move out of the way within 74 of the cursor.
