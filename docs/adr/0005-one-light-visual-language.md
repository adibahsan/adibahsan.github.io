# The 3D Portfolio takes the hero's visual language throughout

Reskin's spec kept the supplied design's look in full: dark ground, Kanit, gradient capitals, stacking dark cards, stock 3D ornaments. The owner then approved a new hero (white, Bricolage Grotesque, ink outlines with hard shadows, a portrait with live eyes) and asked for the rest of the page to match its finish. The whole page now follows the hero, and the supplied design's look is gone apart from the sliding band of technology marks.

The sections are built on the hero's own joke, that AI writes the code and Adib takes the blame, rather than on the layout of the site that inspired the hero: the bio is a `git blame`, the capabilities are a pull request whose checks pass as they are read, and the face returns to read the contact form.

## Consequences

- Where `.scratch/reskin/spec.md` says the visual language is kept, this supersedes it. Its content rules, contract tests and Cutover Readiness bar stand.
- ADR-0004 stands: the projects are drawn as inline SVG. Each has one drawing with three states instead of three drawings, held as data in `src/content/systems.ts`, which replaces tickets 06 to 08.
- The hero is still close to its reference, and its mascot is based on Anthropic's character. Both need settling before Cutover.
- The projects first pinned three cards for over seven screens, and readers felt trapped. They are now cards on a board that open in a drawer: nothing in the section holds the scroll. The alternatives tried are on the branch `prototype/projects-mascot-cue`.
- The bio, the capabilities and the career were first pages to read. Each is now one thing to do: put the AI's draft right, plug in a cartridge, climb a step. Each still says its piece untouched, works from the keyboard, and never holds the scroll. The alternatives are on the branch `prototype/about-capabilities`.
