import { useEffect, useRef } from 'react'

import beanie from '../assets/hero/beanie.webp'
import eraser from '../assets/hero/eraser.webp'
import mascot from '../assets/hero/mascot.webp'
import { Badge } from '../components/hero/Badge'
import { GlassesFrame } from '../components/hero/Glasses'
import { TermCloud } from '../components/hero/TermCloud'
import { hero, sectionIds } from '../content/identity'
import { runStage, type StageElements } from '../lib/hero/stage'
import './hero.css'

/** The headline's words, numbered across both lines: they arrive one by one. */
function Words({ children, from = 0 }: { children: string; from?: number }) {
  return children.split(' ').map((word, index) => (
    <span key={index}>
      {index > 0 && ' '}
      <span className="hero-word" style={{ animationDelay: `${(from + index) * 38}ms` }}>
        {word}
      </span>
    </span>
  ))
}

/**
 * The opening section: a face that looks back.
 *
 * A pinned stage inside a tall section. On load the hat drops and the eyes
 * follow it; on scroll the hat and glasses come off and the face performs. This
 * renders the markup, once; `runStage` moves it, and holds no React state.
 *
 * Layers, back to front: the drifting terms, the head, the white that hides the
 * curls under the hat, the glasses with the head drawn again inside the lenses,
 * and the hat.
 */
export function HeroSection() {
  const elements = useRef<Partial<StageElements>>({})
  const part =
    <K extends keyof StageElements>(name: K) =>
    (element: StageElements[K] | null) => {
      if (element) elements.current[name] = element
    }

  // Every ref below is attached unconditionally, so by now the record is whole.
  useEffect(() => runStage(elements.current as StageElements), [])

  const [headline, answer] = hero.headline
  const [reveal, revealAnswer] = hero.reveal

  return (
    <section ref={part('hero')} id={sectionIds.hero} className="hero">
      <div ref={part('pin')} className="hero-pin">
        <TermCloud ref={part('terms')} />

        <div ref={part('headline')} className="hero-copy hero-headline">
          <h1 className="hero-display">
            <Words>{headline}</Words>
            <br />
            <span className="hero-quiet">
              <Words from={headline.split(' ').length}>{answer}</Words>
            </span>
          </h1>
          <p>{hero.tagline}</p>
        </div>
        <div ref={part('reveal')} className="hero-copy hero-reveal">
          <h2 className="hero-display">
            {reveal}
            <br />
            <span className="hero-quiet">{revealAnswer}</span>
          </h2>
        </div>

        <div ref={part('stage')} className="hero-stage" data-waiting="" data-badge="wait" data-handwriting="wait">
          <div ref={part('head')} className="hero-layer hero-head">
            <img src={hero.portrait.src} alt={hero.portrait.alt} width={1120} height={1715} />
            <canvas ref={part('headCanvas')} aria-hidden="true" />
            <canvas ref={part('eyes')} className="hero-eyes" width={496} height={272} aria-hidden="true" />
          </div>

          <div className="hero-wipe">
            <div ref={part('eraser')} className="hero-layer hero-eraser">
              <img src={eraser} alt="" />
            </div>
          </div>

          <div ref={part('glasses')} className="hero-layer hero-glasses">
            <div className="hero-lens">
              <div ref={part('lensScene')} className="hero-lens-scene">
                <div ref={part('lensHead')} className="hero-layer">
                  <img src={hero.portrait.src} alt="" />
                  <canvas ref={part('lensCanvas')} aria-hidden="true" />
                  <canvas ref={part('lensEyes')} className="hero-eyes" width={496} height={272} aria-hidden="true" />
                </div>
              </div>
              <div className="hero-lens-tint" />
            </div>
            <GlassesFrame />
          </div>

          <div ref={part('beanie')} className="hero-layer hero-beanie">
            <div ref={part('hat')} className="hero-hat">
              <img src={beanie} alt="" />
              <img className="hero-mascot" src={mascot} alt="" />
              <canvas ref={part('knit')} width={1400} height={460} aria-hidden="true" />
            </div>
            <button
              ref={part('hatButton')}
              type="button"
              className="hero-hat-button"
              aria-label="Tip the hat for another line"
            />
          </div>

          <div ref={part('badge')} className="hero-badge-place">
            <Badge />
          </div>
          <p ref={part('thought')} className="hero-thought" aria-hidden="true" />
          <div ref={part('handwriting')} className="hero-handwriting">
            {hero.name}
            <span className="hero-handwriting-aside">
              ,<br />
              {hero.nameAside}
            </span>
            <svg viewBox="0 0 108 44" aria-hidden="true">
              <path d="M6 4C18 28 50 38 100 30" />
              <path className="is-tip" d="M91 23L100 30L90 36" />
            </svg>
          </div>
        </div>

        <button ref={part('cue')} type="button" className="hero-cue">
          {hero.scrollCue}
          <svg viewBox="0 0 40 46" aria-hidden="true">
            <path d="M22 3C13 14 27 22 19 40" />
            <path d="M10 31L19 41L29 32" />
          </svg>
        </button>
      </div>
    </section>
  )
}
