import { BRAND, LAST_UPDATED } from '../lib/content'

export default function Footer() {
  const date = new Date(LAST_UPDATED).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
  return (
    <footer className="footer">
      <p className="footer__mark" aria-hidden="true">
        PATAKA
      </p>
      <address>
        {BRAND.legalName}, {BRAND.city}, India. Write to <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
      </address>
      <p>
        Page last updated <time dateTime={LAST_UPDATED}>{date}</time>. Concept product page built with React Three Fiber, Rapier physics, Motion and GSAP.
      </p>
    </footer>
  )
}
