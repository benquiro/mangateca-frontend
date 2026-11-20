import { BackLink } from '@/shared/components/BackLink'

import { ProductForm } from './ProductForm'

/** A3 · Producto nuevo (`/admin/products/new`): the same form, empty; it is created as a draft. */
export function NewProductPage() {
  return (
    <>
      <title>Mangateca · Nuevo producto</title>
      <BackLink to="/admin/products">Productos</BackLink>
      <h1 className="mt-4 text-[1.75rem] font-extrabold tracking-tight">Nuevo producto</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Se crea como borrador: no se ve en la tienda hasta que lo publiques.
      </p>
      <ProductForm />
    </>
  )
}
