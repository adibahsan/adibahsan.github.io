# Handoff: hero with live eyes

For whoever picks this up next. The page to look at is `live.html`; `index.html` (first copy, beanie) and `cap.html`
(token cap) are earlier variations.

## Run it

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

1. The menu still has the reference's labels (Process, Growth, AI, Work, Play, Contact) and they go nowhere.
2. The layout is still very close to deckerj.com. Make it Adib's own before it goes live.
3. The mascot is based on Anthropic's character. Check their brand rules before it goes live.
4. The rest of the page: nothing below the hero exists here.
5. Rebuild in React and TypeScript inside `portfolio-3d/src` rather than shipping this code.
