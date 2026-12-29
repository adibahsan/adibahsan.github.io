# PROTOTYPE: projects view, scroll cue, mascot

Throwaway. Branch `prototype/projects-mascot-cue`, not for merging. Run `pnpm prototype` in `portfolio-3d/`.
The panel at the bottom right switches each part; the choice is in the address (`?projects=board&cue=note&mascot=beanie`).

**Questions**
1. The live projects section pins three cards for over seven screens and feels stuck. What replaces it?
2. Nothing says to scroll once the opening has played. What should?
3. Which mascot is Adib, for the tab icon, the logo and link previews?

**Measured on deckerj.com (awwwards MCP, 1440 x 900)**
- Selected work: one 684px dotted board, 1035px in all, not pinned. Logo pills lean at its edges.
- A project opens in a drawer: 760px, 12px from the edges, radius 32, 0.8s cubic-bezier(.2,.8,.2,1), a cross, and a 28% ink scrim to click out on.
- Its one pinned scene ("Many hats") is about five screens for five steps, elsewhere on the page.
- Its scroll hint is a 1 x 34px line.

| | |
| --- | --- |
| `projects=board` | Decker's view: board and drawer. Nothing pinned. |
| `projects=scene` | Decker's pinned scene: all three systems in one, with a way to skip. |
| `projects=cards` | Cards that open in place. Nothing pinned, nothing over the page. |
| `cue=note`, `cue=button` | Handwritten, or a button. Both scroll when clicked. |
| `mascot=beanie`, `curls`, `portrait` | Two pixel drawings, and the dotted portrait. |

## Verdict

(to fill in)
