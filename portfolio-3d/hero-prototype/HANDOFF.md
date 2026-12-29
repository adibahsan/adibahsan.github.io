# Handoff: hero with live eyes

For whoever picks this up next. The page to look at is `live.html`; `index.html` (first copy, beanie) and `cap.html`
(token cap) are earlier variations.

## Now in the real app

`live.html` has been rebuilt in React and TypeScript in `portfolio-3d/src`. Change it there; this folder is kept for the
artwork scripts and for comparison. Run `pnpm dev` in `portfolio-3d/`.

| To change | Edit |
| --- | --- |
| All words: headline, hat lines, badge, thoughts, drifting terms, menu | `hero` and `navItems` in `src/content/identity.ts` |
| Expressions on scroll and on load | `src/lib/hero/acting.ts` |
| How the hat lands; letters in the knit font | `src/lib/hero/landing.ts`; `src/lib/hero/knit.ts` |
| What moves when | `src/lib/hero/stage.ts` |
| Looks and sizes | `src/sections/hero.css`, `src/components/site-nav.css` |
| The three project drawings | `src/content/systems.ts` |

The rest of the page follows the hero's look: see `docs/adr/0005-one-light-visual-language.md`.

Changed from the prototype: the menu goes to the real sections, the drifting terms are from Adib's own work, the dark
page slides up over the face as it looks down, and speed no longer depends on the screen's refresh rate.
Checked in Chromium and WebKit, 320 to 1920 wide. Not checked: Firefox, a real phone, a real 120 Hz screen.

## Run the prototype

From `portfolio-3d/`: `pnpm install`, then `pnpm vite --port 5199`, then http://localhost:5199/hero-prototype/live.html.
It is plain HTML, CSS and JS, so any static server works too.

## What the owner asked for and approved

- The hero of deckerj.com, with Adib's face, curly hair and round glasses.
- On load the beanie drops and settles softly; the eyes follow it, then the text on the left, then the badge on the right.
- On scroll the hat and then the glasses fly off, and the face acts. The eyes follow the mouse when scrolling stops.
- Beanie: "WE NEED MORE TOKENS" in cream yarn with the angry mascot. Not Claude's orange: too little contrast on the wool.
- Copy: "AI writes the code. / I take the blame.", then "Tech Lead at hSenid Mobile, building AI agents that mostly behave.",
  then "That's me. / The human in the loop." An earlier third line ("I say 'it depends' for a living") was turned down.

## Where things are

| To change | Edit |
| --- | --- |
| Headlines to try | `HEADLINES` in `live.js`, preview with `?h=2`, `3`, `4` |
| Lines on the hat, badge, thought bubbles | `KNITS`, `LINES`, `SAYS` in `live.js` |
| Expressions on scroll, on load | `SCRIPT`, `OPENING` in `live.js` |
| How the hat lands | `SOFT` in `live.js` |
| Letters available in the knit font | `FONT` in `live.js` (no J, V, Z, hyphen, or digits other than 3) |
| Artwork | `make/make_assets.py` (hair, hat, mascot), `make/make_cap.py bare` (face with the eyes lifted out) |

The artwork scripts need Python with numpy, scipy and pillow. `live.css` builds on `hero.css`.

## Checked

Chromium at 1440, 820 and 390 wide; slow images; background tab; scrolling during the drop; reduced motion.
A second reviewer looked at an earlier round and scored it 8 to 9 out of 10. It has not seen the mascot, the current landing or the copy.

Not checked: Safari, Firefox, a real phone, 120 Hz screens. There are no automated tests.

## Open

1. The layout is still close to deckerj.com. Make it Adib's own before it goes live.
2. The mascot is based on Anthropic's character. Check their brand rules before it goes live.
3. The contact form has only been tested with its server faked.
