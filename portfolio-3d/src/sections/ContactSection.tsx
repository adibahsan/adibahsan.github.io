import { useEffect, useRef, useState, type FormEvent } from 'react'

import { FadeIn } from '../components/FadeIn'
import { Onlooker } from '../components/Onlooker'
import { SectionHeading } from '../components/SectionHeading'
import { contact, hero, sectionIds } from '../content/identity'
import { isSubmittable, isWellFormedAddress } from '../lib/contactForm'

/**
 * No reCAPTCHA, and the Live Portfolio is the evidence rather than the
 * precedent.
 *
 * Its form (`portfolio-react/src/components/Form/Form.tsx`) still imports
 * `react-google-recaptcha`, but the widget itself is commented out and the
 * `isHuman` flag it would set is never read by the submit button beside it. So
 * the integration there is not a working defence being carried over; it is a
 * dead one being revived, and reviving it means a site key to keep alive for a
 * guard that has never guarded anything.
 *
 * Against that: Formspree already filters submissions before they reach the
 * inbox, and can turn on its own captcha or honeypot from its dashboard without
 * a line changing here — so the cheap answer stays available if spam ever
 * actually arrives. And the cost is real: the widget is a third-party script
 * and a Google box on a page that otherwise vendors every asset and makes
 * no runtime request to anyone, sitting in the one section a recruiter has to
 * get through. A visible obstacle on a form that receives a handful of messages
 * a year buys less than it costs.
 *
 * Revisit if the inbox says otherwise. Until then the guard is the provider's.
 */

/** Where the form is in its round trip. Every one of these renders. */
type Status = 'idle' | 'sending' | 'sent' | 'failed'

const LABEL = 'font-display text-lg font-bold tracking-tight'
const NOTE = 'text-sm leading-relaxed text-muted'
const FIELD =
  'w-full rounded-2xl border-2 border-ink bg-paper px-4 py-3.5 text-ink placeholder:text-muted disabled:opacity-50'

/** The closing section, and the end of the page. */
export function ContactSection() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState<Status>('idle')

  // Only after the field has been left, so the note appears when the address is
  // finished rather than scolding someone three characters into typing it.
  const [addressVisited, setAddressVisited] = useState(false)

  /** Send was pressed with something still missing, so say what even if nothing was typed. */
  const [tried, setTried] = useState(false)
  const confirmation = useRef<HTMLDivElement>(null)

  // The form it replaces held the focus, which would otherwise fall to the body.
  useEffect(() => {
    if (status === 'sent') confirmation.current?.focus()
  }, [status])

  const sending = status === 'sending'
  const ready = isSubmittable({ email, message }) && !sending
  const addressWrong = addressVisited && email !== '' && !isWellFormedAddress(email)

  /*
   * What the disabled button is still waiting for, or null when it is not
   * waiting for anything.
   *
   * A greyed-out Send with nothing to explain it is a silent failure, so the
   * button says why: once something has been typed, or once it is pressed.
   *
   * The address is named first when both are outstanding — it is the field
   * above, and answering them top to bottom is the order they are read in.
   */
  const started = tried || email.trim() !== '' || message.trim() !== ''
  const outstanding = !isWellFormedAddress(email)
    ? 'an address I can reply to'
    : message.trim() === ''
      ? 'a message'
      : null

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return
    if (!ready) return setTried(true)

    setStatus('sending')

    try {
      // The same Formspree form the Live Portfolio posts to, reached with a
      // plain fetch rather than `@formspree/react`: the hook is a dependency
      // and a component contract wrapped around one POST, and this is the same
      // integration without either. `Accept: application/json` is what makes
      // the provider answer with JSON instead of redirecting to its own thank-
      // you page, which is the whole of what the SDK arranges.
      const response = await fetch(contact.formEndpoint, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        // Trimmed, exactly as `isSubmittable` judged them.
        body: JSON.stringify({ email: email.trim(), message: message.trim() }),
      })

      // A rejected promise is a network that never carried it; a non-OK
      // response is a provider that refused it. Both are failures to the person
      // waiting, and neither may pass silently.
      setStatus(response.ok ? 'sent' : 'failed')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <section id={sectionIds.contact} className="overflow-x-clip px-4 pt-28 sm:px-10 md:pt-40">
      <div className="mx-auto max-w-[620px] text-center">
        <SectionHeading>{contact.heading}</SectionHeading>
        <FadeIn as="p" delay={0.1} className="mt-5 text-[17px] leading-relaxed text-muted">
          {contact.intro}
        </FadeIn>
      </div>

      <div className="mx-auto mt-10 max-w-[720px]">
        <Onlooker pleased={status === 'sent'} />
        <div className="plate relative rounded-[28px] p-6 sm:rounded-[36px] sm:p-9">
          {status === 'sent' ? (
            // Replacing the form rather than sitting above it: the send
            // happened, and leaving the fields there invites a second copy of
            // the same message. Focus moves here, which also reads it out.
            <div ref={confirmation} tabIndex={-1} className="rounded-2xl outline-none flex flex-col gap-3 py-10 text-center">
              <p className="display text-3xl">Message sent.</p>
              <p className="text-muted">{`Thanks. I'll reply to ${email.trim()}.`}</p>
            </div>
          ) : (
            // `noValidate` hands the gate to the rule in `lib/contactForm.ts`.
            // The browser's own bubble would otherwise fire first, in its own
            // styling and its own words, for a question already answered here.
            <form noValidate onSubmit={send} className="flex flex-col gap-6">
              <label className="flex flex-col gap-2">
                <span className={LABEL}>Your email</span>
                <input
                  // `type="email"` for the keyboard it summons on a phone, not
                  // for the validation it would otherwise bring with it.
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  onBlur={() => setAddressVisited(true)}
                  disabled={sending}
                  aria-invalid={addressWrong || undefined}
                  aria-describedby={addressWrong ? 'contact-address-note' : undefined}
                  className={FIELD}
                />
                {addressWrong && (
                  <span id="contact-address-note" className={NOTE}>
                    That does not look like an address I could reply to.
                  </span>
                )}
              </label>

              <label className="flex flex-col gap-2">
                <span className={LABEL}>Your message</span>
                <textarea
                  name="message"
                  rows={5}
                  placeholder="What are you building, and what would you hand me?"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  disabled={sending}
                  className={`${FIELD} resize-y`}
                />
              </label>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <button
                  type="submit"
                  // Not `disabled`: a keyboard skips that, and so never hears why.
                  aria-disabled={!ready}
                  aria-busy={sending}
                  aria-describedby={
                    started && outstanding && !sending ? 'contact-outstanding-note' : undefined
                  }
                  className="pill !h-12 !bg-brand !px-8 !text-white aria-disabled:cursor-not-allowed aria-disabled:!bg-mist aria-disabled:!text-muted"
                >
                  {sending ? 'Sending' : 'Send'}
                </button>

                {started && outstanding && !sending && (
                  <p id="contact-outstanding-note" className={NOTE}>
                    Still needs {outstanding}.
                  </p>
                )}

                {status === 'failed' && (
                  // Actionable, and beside a form that still holds every word
                  // they typed: nothing was cleared, so retrying costs a click.
                  <p role="alert" className="text-sm leading-relaxed text-ink">
                    {'That did not send. Try again, or write to '}
                    <a href={`mailto:${contact.email}`} className="font-semibold text-brand underline">
                      {contact.email}
                    </a>
                    .
                  </p>
                )}
              </div>
            </form>
          )}
        </div>

        <ul className="mt-12 flex flex-wrap justify-center gap-3">
          {/* Same origin, so it opens rather than downloads: a résumé is read
              before it is filed, and the browser's viewer saves it either way. */}
          {[contact.resume, ...contact.links].map(({ label, href }) => (
            <li key={label}>
              <a href={href} target="_blank" rel="noreferrer" className="pill">
                {label}
              </a>
            </li>
          ))}
          <li>
            <a href={`mailto:${contact.email}`} className="pill">
              {contact.email}
            </a>
          </li>
        </ul>
      </div>

      <footer className="mx-auto mt-20 flex max-w-[1240px] flex-wrap items-center justify-between gap-4 border-t-2 border-ink py-8 text-sm text-muted">
        <p>
          <span className="block font-hand text-[44px] leading-none text-brand">{hero.name}</span>
          {contact.footer}
        </p>
        <a href={`#${sectionIds.hero}`} className="font-semibold text-ink hover:text-brand">
          Back to top ↑
        </a>
      </footer>
    </section>
  )
}
