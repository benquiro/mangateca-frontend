import { NewsletterForm } from './NewsletterForm'

/** Dark block with the subscribe form (home page). `id` lets "Suscribirme otra vez" link here. */
export function NewsletterSection() {
  return (
    <section
      id="newsletter"
      aria-labelledby="newsletter-title"
      className="relative mt-20 overflow-hidden rounded-2xl bg-[oklch(0.2_0.01_170)] px-6 py-10 text-white md:px-12 md:py-14"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage: 'radial-gradient(oklch(1 0 0 / 0.1) 1px, transparent 1.6px)',
          backgroundSize: '9px 9px',
          maskImage: 'radial-gradient(40rem 20rem at 100% 0%, black, transparent 70%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -start-24 -bottom-24 size-72 rounded-full bg-primary/25 blur-3xl"
      />
      <div className="relative grid items-center gap-10 md:grid-cols-[1fr_auto]">
        <div className="max-w-lg">
          <h2
            id="newsletter-title"
            className="text-3xl leading-tight font-extrabold tracking-tight text-balance"
          >
            Las novedades, cada viernes en tu correo
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/70">
            Lanzamientos, reposiciones y ofertas. Un correo a la semana, sin spam.
          </p>
        </div>
        <NewsletterForm />
      </div>
    </section>
  )
}
