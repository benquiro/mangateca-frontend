import { Search } from 'lucide-react'

import { Button } from '@/shared/ui/button'

// Sample page for E0: shows the button variants from the design guide.
// It is replaced by the real router in E1/E2.
export function StyleGuidePage() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-20">
      <p className="text-xs font-bold tracking-[0.08em] text-brand-ink uppercase">Mangateca</p>
      <h1 className="mt-2 text-5xl leading-[1.05] font-extrabold tracking-tight text-balance">
        Base del proyecto
      </h1>

      <section aria-labelledby="buttons-title" className="mt-20">
        <h2 id="buttons-title" className="text-2xl font-bold tracking-tight">
          Botones
        </h2>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Button>Ver novedades</Button>
          <Button variant="secondary">Ver catálogo</Button>
          <Button variant="ghost">Iniciar sesión</Button>
          <Button variant="secondary" size="icon" aria-label="Buscar">
            <Search />
          </Button>
          <Button disabled>Deshabilitado</Button>
        </div>
      </section>
    </main>
  )
}
