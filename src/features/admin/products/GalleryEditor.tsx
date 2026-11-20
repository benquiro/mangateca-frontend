import { Plus, X } from 'lucide-react'
import { useState } from 'react'

import { HTTPS_URL } from '@/features/admin/shared/ImageUrlField'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'

export interface GalleryImage {
  url: string
  altText: string
}

export const MAX_IMAGES = 10

interface GalleryEditorProps {
  value: GalleryImage[]
  onChange: (images: GalleryImage[]) => void
  /** Names the pictures that are added: "Frieren, imagen 3". */
  productName: string
}

/** The extra images after the cover (interiors, back cover): remove them, or add one by its address. */
export function GalleryEditor({ value, onChange, productName }: GalleryEditorProps) {
  const [adding, setAdding] = useState(false)
  const [address, setAddress] = useState('')
  const [problem, setProblem] = useState<string>()

  function add() {
    const url = address.trim()
    if (!HTTPS_URL.test(url)) {
      setProblem('Escribe la dirección de la imagen; tiene que empezar por https://.')
      return
    }
    onChange([
      ...value,
      { url, altText: `${productName.trim() || 'Producto'}, imagen ${value.length + 1}` },
    ])
    setAddress('')
    setProblem(undefined)
    setAdding(false)
  }

  return (
    <div>
      <p className="text-[0.8125rem] font-semibold">
        Más imágenes <span className="font-normal text-muted-foreground">(opcional)</span>
      </p>
      <ul role="list" aria-label="Más imágenes" className="mt-1.5 flex flex-wrap gap-2.5">
        {value.map((image, index) => (
          <li key={`${image.url}-${index}`} className="relative w-14">
            <ProductCover coverUrl={image.url} alt={image.altText} className="w-14" />
            <button
              type="button"
              aria-label={`Quitar imagen ${index + 1}`}
              onClick={() => onChange(value.filter((_, at) => at !== index))}
              className="absolute -end-2 -top-2 grid size-6 place-items-center rounded-full bg-card text-muted-foreground shadow-border hover:text-foreground"
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          </li>
        ))}
        {value.length < MAX_IMAGES && (
          <li>
            <button
              type="button"
              aria-label="Añadir imagen"
              aria-expanded={adding}
              onClick={() => setAdding((open) => !open)}
              className="grid aspect-[2/3] w-14 place-items-center rounded-sm border border-dashed border-input text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
            >
              <Plus aria-hidden="true" className="size-[1.125rem]" />
            </button>
          </li>
        )}
      </ul>
      {adding && (
        <div className="mt-3">
          <div className="flex gap-2">
            <Input
              aria-label="Dirección de la imagen"
              type="url"
              placeholder="https://"
              aria-invalid={problem ? true : undefined}
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              onKeyDown={(event) => {
                // Enter adds the picture; it never submits the product form.
                if (event.key === 'Enter') {
                  event.preventDefault()
                  add()
                }
              }}
            />
            <Button type="button" variant="secondary" onClick={add}>
              Añadir
            </Button>
          </div>
          {problem && <p className="mt-1.5 text-xs font-semibold text-destructive">{problem}</p>}
        </div>
      )}
      {value.length >= MAX_IMAGES && (
        <p className="mt-1.5 text-xs text-muted-foreground">Máximo {MAX_IMAGES} imágenes.</p>
      )}
      <p className="mt-1.5 text-xs text-muted-foreground">
        Interiores o contraportada. Se ven en la galería de la ficha, después de la portada.
      </p>
    </div>
  )
}
