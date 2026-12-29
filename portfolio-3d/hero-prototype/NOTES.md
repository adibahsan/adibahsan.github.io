# PROTOTYPE: hero after deckerj.com

Throwaway. Question: does this hero, with Adib's face and name, feel right as the start of the portfolio?

**Run:** `pnpm vite --port 5199` in `portfolio-3d/`, then http://localhost:5199/hero-prototype/

- Layout, type, colours and timings: measured on deckerj.com at 1440 x 900.
- Artwork: all made here by `make/make_assets.py` (portrait, curls, hat) and inline SVG (glasses, hand). Nothing copied from the reference.
- Differences on purpose: curly hair, round glasses, and the glasses stay on when the hat lifts. `?glasses=fly` gives the reference's behaviour.
- The menu links go nowhere yet.
- Before publishing: this is a close copy of another designer's page. Use it to learn from, then make it Adib's own.

## Variation 2: token cap (`cap.html`)

http://localhost:5199/hero-prototype/cap.html

- Black cap with the pixel critter and "We require more tokens!", drawn by `make/make_cap.py` after the photo Adib sent.
- The eyes, lids and brows are drawn live. What they do at each scroll position is the `SCRIPT` table in `cap.js`; edit a row to change an expression.
- Before scrolling, the eyes follow the pointer. They blink now and then, and glance the way you scroll.
- The pinned section is 480vh instead of 340vh, to give the expressions room.
- With reduced motion on, the eyes stay still.
- The critter and slogan are someone else's merch design. Check that before publishing.

## Variation 3: beanie, bare eyes (`live.html`)

http://localhost:5199/hero-prototype/live.html

- The beanie is back, with lines knitted into the cuff. Click it for the next one. The list is `KNITS` in `live.js`.
- The glasses fly off after the hat, as on deckerj.com, so nothing covers the eyes. While on, they are thinner and clearer.
- `SCRIPT` holds the expressions, `SAYS` the thoughts that go with them, `LINES` what the greeting badge says.
- On load the hat drops over the eyes and is pushed back up, settling softly, then the eyes follow the text on each side. The table is `OPENING`, in milliseconds. The landing is one spring: `SOFT` in `live.js` sets how it feels (more `drag` is softer, less `gravity` is slower).
- Headlines: "AI writes the code. I take the blame.", then "That's me. The human in the loop." Alternatives are `HEADLINES` in `live.js`; preview with `?h=2`, `3` or `4`.
- Cream yarn, about 10:1 against the wool. An angry version of the Claude pixel critter sits on the crown, drawn by `mascot()` in `make/make_assets.py`. It fumes now and then, and on hover. It is based on Anthropic's character: check their brand rules before publishing.
- Stop scrolling and move the mouse: the eyes follow it, and cross when it is on the nose.

## Verdict

Variation 3 (`live.html`) wins: the beanie, the bare eyes and the hat drop. Next step is to rebuild it properly
in the real page. The other two variations are kept only for comparison. See `HANDOFF.md`.
