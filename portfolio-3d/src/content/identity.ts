/**
 * The page's content, and the structure the nav navigates.
 *
 * Everything a content change touches lives here. The sections own placement
 * and this module owns what is placed. The three featured systems are data of
 * their own, in `systems.ts`.
 *
 * Art is imported rather than linked. Reskin vendors every asset into the app,
 * so the page fetches no image from a third party (its fonts still come from
 * Google); the imports also mean a missing file fails the build rather than the page.
 */

import portraitImage from '../assets/hero/head.webp'
import astro from '../assets/marks/astro.svg'
import docker from '../assets/marks/docker.svg'
import expo from '../assets/marks/expo.svg'
import fastapi from '../assets/marks/fastapi.svg'
import gemini from '../assets/marks/googlegemini.svg'
import java from '../assets/marks/openjdk.svg'
import kotlin from '../assets/marks/kotlin.svg'
import langgraph from '../assets/marks/langgraph.svg'
import nextjs from '../assets/marks/nextdotjs.svg'
import node from '../assets/marks/nodedotjs.svg'
import openai from '../assets/marks/openai.svg'
import playwright from '../assets/marks/playwright.svg'
import postgresql from '../assets/marks/postgresql.svg'
import prisma from '../assets/marks/prisma.svg'
import python from '../assets/marks/python.svg'
import qdrant from '../assets/marks/qdrant.svg'
import react from '../assets/marks/react.svg'
import redis from '../assets/marks/redis.svg'
import springboot from '../assets/marks/springboot.svg'
import typescript from '../assets/marks/typescript.svg'
import vercel from '../assets/marks/vercel.svg'

/**
 * The page's sections, by the identifier each one anchors at.
 *
 * These live here, beside the nav that points at them, rather than as literals
 * in the section components: two strings that must match are one edit away from
 * drifting when they sit in different files, and holding both makes "every nav
 * target resolves" checkable as data, without rendering anything.
 *
 * That check reaches the nav and no further. Whether a section actually renders
 * the identifier it is given is not testable without a DOM, so adding an entry
 * here does not mean a section answers to it.
 */
export const sectionIds = {
  hero: 'hero',
  marquee: 'marquee',
  about: 'about',
  capabilities: 'capabilities',
  projects: 'projects',
  experience: 'experience',
  contact: 'contact',
} as const

/**
 * The page nav, in the order it reads across the bar.
 *
 * Four items. The supplied design's `Price` is gone:
 * it presupposed the freelance sales the supplied design was built around, and
 * this is not a shopfront. Contact takes the fourth slot now that there is a
 * section for it to reach.
 *
 * Targets are taken from {@link sectionIds} rather than written out. A literal
 * would compile just as happily, which is why the contract test sweeps them.
 */
export const navItems = [
  { label: 'About', target: sectionIds.about },
  { label: 'Capabilities', target: sectionIds.capabilities },
  { label: 'Projects', target: sectionIds.projects },
  { label: 'Contact', target: sectionIds.contact },
] as const

/** Published once here: the contact section, the nav and the hero badge all give it out. */
const email = 'adibahsanchowdhury@gmail.com'

/**
 * The hero's words. The headline and its reveal are the approved copy; what the
 * face does while they are up is `lib/hero/acting.ts`.
 */
export const hero = {
  headline: ['AI writes the code.', 'I take the blame.'],
  tagline: 'Tech Lead at hSenid Mobile, building AI agents that mostly behave.',
  /** Handwritten at the foot of the screen once the opening has played. */
  scrollCue: 'scroll, the hat comes off',
  /** The headline once the hat and glasses are off. */
  reveal: ["That's me.", 'The human in the loop.'],
  /**
   * The name, handwritten beside the face. The headline no longer carries it, so
   * this is where a visitor finds it: it stays on every screen size, and only
   * the aside is dropped on narrow ones.
   */
  name: 'Adib Chowdhury',
  /** Beside the portrait in the nav. */
  firstName: 'Adib',
  nameAside: "if we're being formal",
  portrait: {
    src: portraitImage,
    alt: 'Dotted portrait of Adib Chowdhury with curly hair and round glasses. The eyes react as you scroll.',
  },
  /**
   * Lines knitted into the hat, a row per string. Clicking the hat goes to the
   * next. The knit font has no J, V, Z, hyphen, or digit but 3; the contract
   * test catches a line it cannot knit.
   */
  hatLines: [
    ['WE NEED', 'MORE TOKENS'],
    ["YOU'RE", 'ABSOLUTELY RIGHT!'],
    ['ULTRATHINK'],
    ['WORKS ON', 'MY HEAD'],
    ['CONTEXT LEFT: 3%', 'PLEASE BE BRIEF'],
    ['ESC TO', 'INTERRUPT'],
    ['I SEE THE ISSUE', 'NOW'],
    ['PROD IS FINE', 'PROBABLY'],
    ['LGTM', "(DIDN'T READ IT)"],
  ],
  /** What the badge says, and the note under it. Clicking goes to the next. */
  badgeLines: [
    { text: "Hi, I'm Adib", note: '' },
    { text: 'Great question!', note: 'I have no idea' },
    { text: 'All tests pass.', note: 'I deleted the tests' },
    { text: 'I found the root cause.', note: 'fourth time today' },
    { text: "It's a one-line fix.", note: '412 files changed' },
    { text: 'Usage limit reached.', note: 'resets at 3am' },
    { text: "Fine. Let's talk →", note: 'click to copy my email' },
    /** Copies the address on the way in. */
    { text: 'Email copied ✓', note: email, copies: true },
  ],
  /**
   * What it is thinking, by scroll progress through the hero (0 to 1), on the
   * same scale as the expressions they go with. `working` puts a spinner first.
   */
  thoughts: [
    { from: 0.325, to: 0.4, text: 'Context lost. Glasses too.', working: false },
    { from: 0.5, to: 0.625, text: 'Discombobulating…', working: true },
    { from: 0.64, to: 0.705, text: 'git blame says… me.', working: false },
    { from: 0.712, to: 0.762, text: 'Works on my machine.', working: false },
    { from: 0.785, to: 0.845, text: 'Compacting conversation…', working: true },
  ],
  /** Drifting out from behind the head: the vocabulary of the work below it. */
  terms: [
    'top_k', 'rerank()', '{ }', '</>', 'embed()', 'git push', '=>', '.tsx', '.py', '200 OK',
    'recall@10', '~/', 'p95', 'cosine', 'traces', 'await', 'retry(3)', 'tool_call', 'SELECT *',
    'Σ', 'ADR-0004', 'docker compose up', '◇', '✦', '○', 'fan-out', 'eval gate', '429', '∆',
    'LGTM', 'max_tokens',
  ],
} as const

/**
 * The marquee band's 21 tiles: the technologies the work is actually built
 * with, current stack first and a short JVM tail.
 *
 * The tail is deliberate rather than nostalgic — a JVM-shaped opportunity still
 * finds him through it, without the band advertising a stack he has largely
 * left. Splitting the set across the two rows is the section's business.
 */
export const marqueeMarks = [
  { name: 'Python', src: python },
  { name: 'TypeScript', src: typescript },
  { name: 'FastAPI', src: fastapi },
  { name: 'LangGraph', src: langgraph },
  { name: 'Qdrant', src: qdrant },
  { name: 'OpenAI', src: openai },
  { name: 'Gemini', src: gemini },
  { name: 'Next.js', src: nextjs },
  { name: 'React', src: react },
  { name: 'Expo', src: expo },
  { name: 'Node.js', src: node },
  { name: 'PostgreSQL', src: postgresql },
  { name: 'Prisma', src: prisma },
  { name: 'Redis', src: redis },
  { name: 'Docker', src: docker },
  { name: 'Playwright', src: playwright },
  { name: 'Astro', src: astro },
  { name: 'Vercel', src: vercel },
  { name: 'Kotlin', src: kotlin },
  { name: 'Spring Boot', src: springboot },
  { name: 'Java', src: java },
] as const

/**
 * The about section: the bio, as a draft the AI wrote with too much confidence.
 * Each pair is what it claimed and what is true. Fixing one moves the blame for
 * it to Adib, which is what the headline promised.
 */
export const about = {
  heading: 'git blame about-me.md',
  hint: 'the AI wrote this. tap to fix it',
  fixed: 'much better.',
  draft: [
    "I'm a tech lead in",
    { ai: 'the cloud', adib: 'Dhaka' },
    '. My agents',
    { ai: 'never fail', adib: 'get tested first' },
    ',',
    { ai: 'need no humans', adib: 'answer to one' },
    ', and',
    { ai: 'explain themselves', adib: 'leave good notes' },
    '.',
  ],
} as const

/**
 * The five capabilities, as cartridges for one console.
 *
 * `short` is the skill in plain words and `description` the detail beside it.
 * `check` picks the toy that acts it out, in `components/capabilities/toys`.
 */
export const capabilities = {
  /**
   * A note for whoever edits this copy next: the source it is drawn from carries
   * accuracy notes, and several of its claims are worded narrowly on purpose.
   * The standards work below is one of them — the ruleset was authored by a
   * colleague, and the contribution here was rolling it out and adding the
   * security-review pass. "Rolled out" and "added" are load-bearing; do not
   * promote them to "wrote" or "designed".
   */
  heading: ['Pick a skill.', 'Plug it in.'],
  hint: 'each cartridge is a tiny game',
  merge: 'Merge Adib',
  items: [
    {
      check: 'retrieval',
      name: 'Retrieval systems',
      short: 'Find the right thing.',
      description:
        'Hybrid dense and sparse retrieval over a vector store, a reranking pass, and a query-understanding layer that splits one question into the separate constraints it actually contains.',
    },
    {
      check: 'agents',
      name: 'Agent orchestration',
      short: 'Split the work.',
      description:
        'Multi-agent systems that hold multi-turn state, fan work out to subagents rather than answering everything in one pass, and join a shared workspace as members alongside the people in it.',
    },
    {
      check: 'evals',
      name: 'Evaluation and tracing',
      short: 'Prove it got better.',
      description:
        'An eval harness over a fixed reference set, gated before release, with tracing on every model call, so a change can be shown to have helped rather than assumed to have.',
    },
    {
      check: 'product',
      name: 'Product engineering',
      short: 'Build the whole thing.',
      description:
        'Full-stack delivery across web, mobile and backend: TypeScript in front, Python and the JVM behind, containers and CI underneath, shipped to real users since 2019.',
    },
    {
      check: 'leadership',
      name: 'Technical leadership',
      short: 'Keep the bar up.',
      description:
        'Architecture and code review across five products and fifteen engineers, with decisions recorded as ADRs, agentic-coding standards rolled out across the main product, and a security-review pass added over them.',
    },
  ],
} as const

/** The featured work. The three systems themselves are `systems.ts`. */
export const projects = {
  heading: ['Selected', 'systems.'],
  intro: 'The code is private, so here is the architecture instead. Open one.',
} as const

/**
 * The rest of the work, as a compact list below the systems.
 *
 * `href` is null where a project has no public destination, which is most of
 * them: a live link is offered when one exists and nothing is drawn when one
 * does not. The contract test's field sweep names the fields the list reads and
 * leaves `href` out on those grounds.
 */
export const otherProjectsHeading = ['Side branches,', 'some of them merged.'] as const

export const otherProjects = [
  {
    name: 'Get It.',
    note: 'A study companion that turns a PDF into a measurable mastery map, built around the document rather than replacing it. GDG AI Hack Milan 2026.',
    stack: ['Next.js', 'React', 'Three.js', 'Electron'],
    href: 'https://getit.noesisai.it',
  },
  {
    name: 'Stacksmith',
    note: 'One sentence in, a provisioned architecture plan for the Stripe Projects CLI out: providers, reasoning, commands and an environment map. Stripe Dhaka 2026.',
    stack: ['Next.js', 'OpenRouter', 'Supabase'],
    href: 'https://stacksmith-seven.vercel.app',
  },
  {
    name: 'Vesta',
    note: 'A bilingual reproductive-health platform for the Bangladesh market, with carrier billing and SMS through the operator SDK, delivered against a formal specification.',
    stack: ['Next.js', 'Prisma', 'Postgres', 'Redis'],
    href: null,
  },
  {
    name: 'Engineering Delivery Analytics',
    note: 'A read-only pipeline over self-hosted GitLab computing five delivery metrics, each sliced before and after AI adoption, labelling its own confidence per metric.',
    stack: ['GitLab API'],
    href: null,
  },
  {
    name: "Write JS That Doesn't Hurt",
    note: 'An advanced Next.js session for senior engineers, where every before-and-after pair in the talk exists as a runnable demo rather than a slide.',
    stack: ['Next.js', 'React'],
    href: 'https://github.com/adibahsan/hms-tech-talks',
  },
  {
    name: 'AI Learning Harness',
    note: 'Gives a static teaching methodology the two things it lacks, a clock and somewhere to record a result, through spaced-repetition scheduling over an LLM harness.',
    stack: ['Astro', 'SQLite'],
    href: null,
  },
] as const

/**
 * Work history and education, newest first, climbed as a staircase. `year` and
 * `short` are what each step says.
 *
 * From the owner's CV and role document, using only what they agree on. The
 * percentages in the CV are self-reported and are left there.
 */
export const experience = {
  heading: ['Seven years,', 'one step at a time.'],
  hint: 'click a step, or use ← →',
  entries: [
    {
      when: 'Apr 2026 to now',
      year: '2026',
      short: 'Tech lead',
      role: 'Tech Lead',
      place: 'hSenid Mobile, Dhaka',
      text: 'Architecture and code review across five products and fifteen engineers. Shipped the restaurant discovery agent and the two agent orchestrations above.',
    },
    {
      when: 'Apr 2024 to Mar 2026',
      year: '2024',
      short: 'Associate lead',
      role: 'Associate Tech Lead',
      place: 'hSenid Mobile, Dhaka',
      text: 'Led the move from a Kotlin and Spring Boot monolith to a TypeScript monorepo, and relaunched the AppiGo Rush app on both stores after a two-year break.',
    },
    {
      when: 'Nov 2022 to Apr 2024',
      year: '2022',
      short: 'Senior',
      role: 'Senior Software Engineer',
      place: 'hSenid Mobile, remote',
      text: 'Led the AppiGo Retailer team, architected its OAuth2 identity provider, and added recurring payments to the payment gateway.',
    },
    {
      when: 'Apr 2021 to Oct 2022',
      year: '2021',
      short: 'Engineer',
      role: 'Software Engineer',
      place: 'hSenid Mobile, remote',
      text: 'Built the AppiGo delivery system: Kotlin services that handle concurrent orders, and the rider app for Android and iOS.',
    },
    {
      when: 'Apr 2019 to Mar 2021',
      year: '2019',
      short: 'Junior',
      role: 'Junior, then Associate Software Engineer',
      place: 'hSenid Mobile',
      text: 'Where it started: Kotlin, Java and Spring Boot backends for retail and payments.',
    },
    {
      when: 'Jan 2015 to Dec 2018',
      year: '2015',
      short: 'Student',
      role: 'BSc in Computer Science and Engineering',
      place: 'Islamic University of Technology, Gazipur',
      text: 'With an internship at Samsung R&D Institute Bangladesh in 2017, building native Android prototypes.',
    },
  ],
} as const

/**
 * The closing section: how to reach him, and the form that does it.
 *
 * `formEndpoint` is the Formspree form the Live Portfolio already posts to,
 * reused rather than replaced — a second provider would be a second account to
 * keep alive for no gain.
 *
 * No phone number. A public page aimed at recruiters should not publish one,
 * and the Live Portfolio's habit of doing so is not carried over.
 */
export const contact = {
  heading: ['Say hello.', 'A human replies.'],
  intro:
    'Looking for applied AI work where reliability gets as much attention as capability. If that is the shape of your team, write to me.',
  /** Knitted into the hat of the face over the form. Same font as `hero.hatLines`. */
  hat: ['A HUMAN', 'WILL REPLY'],
  footer: 'Written by AI. Blame Adib.',
  email,
  formEndpoint: 'https://formspree.io/f/mzbnekdk',
  resume: {
    label: 'Résumé',
    /** Vendored into `public/`, so the link survives a rebuild and a rename. */
    href: '/adib-ahsan-chowdhury-resume.pdf',
  },
  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/adib-ahsan/' },
    { label: 'GitHub', href: 'https://github.com/adibahsan' },
  ],
} as const
