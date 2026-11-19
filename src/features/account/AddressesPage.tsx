import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'

import { applyApiErrors } from '@/shared/api/apply-api-errors'
import { isApiError } from '@/shared/api/api-error'
import { toUserMessage } from '@/shared/api/errors'
import {
  getListMyAddressesQueryKey,
  useCreateAddress,
  useDeleteAddress,
  useListMyAddresses,
  useSetDefaultAddress,
  useUpdateAddress,
} from '@/shared/api/generated/endpoints/addresses/addresses'
import type { AddressResponse } from '@/shared/api/generated/model'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { FormDialog } from '@/shared/components/FormDialog'
import {
  AddressCard,
  AddressForm,
  toAddressFormValues,
  toAddressRequest,
} from '@/shared/domain/address'
import { useToast } from '@/shared/hooks/useToast'
import { addressFormSchema, type AddressFormValues } from '@/shared/lib/schemas'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'

const MAX_ADDRESSES = 10
// The same request as the checkout, so both share the cached list.
const LIST_PARAMS = { size: 20 }

const ADDRESS_FIELDS = [
  'recipient',
  'phone',
  'region',
  'commune',
  'street',
  'complement',
  'postalCode',
] as const

const isGone = (error: unknown) => isApiError(error) && error.type === 'address-not-found'

/** Reloads the list everywhere it is cached and reports an address that no longer exists. */
function useAddressRefresh() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const refresh = () => queryClient.invalidateQueries({ queryKey: getListMyAddressesQueryKey() })
  const reportGone = (error: unknown) => {
    toast.message(toUserMessage(error))
    void refresh()
  }
  return { refresh, reportGone }
}

type Editing = { kind: 'new'; first: boolean } | { kind: 'edit'; address: AddressResponse }

function AddressDialog({ editing, onClose }: { editing: Editing; onClose: () => void }) {
  const toast = useToast()
  const { refresh, reportGone } = useAddressRefresh()
  const create = useCreateAddress()
  const update = useUpdateAddress()
  const [failure, setFailure] = useState<unknown>(null)
  const current = editing.kind === 'edit' ? editing.address : undefined
  // The first address is the default by force, and the default one cannot stop being it here.
  const lockDefault = editing.kind === 'new' ? editing.first : editing.address.isDefault
  const form = useForm<AddressFormValues>({
    resolver: zodResolver(addressFormSchema),
    defaultValues: { ...toAddressFormValues(current), makeDefault: lockDefault },
  })

  const onSubmit = form.handleSubmit(async (values) => {
    setFailure(null)
    const data = toAddressRequest({ ...values, makeDefault: lockDefault || values.makeDefault })
    try {
      if (current) await update.mutateAsync({ addressId: current.id, data })
      else await create.mutateAsync({ data })
    } catch (error) {
      if (isGone(error)) {
        onClose()
        reportGone(error)
      } else if (!applyApiErrors(form.setError, error, ADDRESS_FIELDS)) {
        setFailure(error)
      }
      return
    }
    await refresh()
    toast.message(current ? 'Dirección actualizada.' : 'Dirección guardada.')
    onClose()
  })

  return (
    <FormDialog
      size="lg"
      title={current ? 'Editar dirección' : 'Nueva dirección'}
      dirty={form.formState.isDirty}
      discardSubject="dirección"
      submitLabel="Guardar dirección"
      busy={form.formState.isSubmitting}
      error={failure !== null ? toUserMessage(failure) : undefined}
      onSubmit={onSubmit}
      onClose={onClose}
    >
      <AddressForm form={form} bare showDefaultOption lockDefault={lockDefault} />
    </FormDialog>
  )
}

function DeleteAddressDialog({
  address,
  others,
  onClose,
}: {
  address: AddressResponse
  /** How many addresses stay: the default moves to one of them. */
  others: number
  onClose: () => void
}) {
  const toast = useToast()
  const { refresh, reportGone } = useAddressRefresh()
  const remove = useDeleteAddress()

  const onConfirm = () =>
    remove.mutate(
      { addressId: address.id },
      {
        onSuccess: async () => {
          await refresh()
          toast.message('Dirección eliminada.')
          onClose()
        },
        onError: (error) => {
          onClose()
          if (isGone(error)) reportGone(error)
          else toast.message(toUserMessage(error))
        },
      },
    )

  return (
    <ConfirmDialog
      title="¿Eliminar esta dirección?"
      description={[
        `${address.street}, ${address.commune}.`,
        'Los pedidos que ya hiciste no cambian.',
        address.isDefault && others > 0
          ? 'La dirección más reciente pasará a ser la predeterminada.'
          : null,
      ]
        .filter(Boolean)
        .join(' ')}
      confirmLabel="Eliminar"
      busyLabel="Eliminando…"
      busy={remove.isPending}
      onConfirm={onConfirm}
      onClose={onClose}
    />
  )
}

/** T25 · `/account/addresses`: the saved addresses, up to 10, with the default one first. */
export function AddressesPage() {
  const toast = useToast()
  const { refresh, reportGone } = useAddressRefresh()
  const query = useListMyAddresses(LIST_PARAMS)
  const setDefault = useSetDefaultAddress()
  const [editing, setEditing] = useState<Editing | null>(null)
  const [deleting, setDeleting] = useState<AddressResponse | null>(null)

  const addresses = [...(query.data?.content ?? [])].sort(
    (a, b) => Number(b.isDefault) - Number(a.isDefault),
  )
  const full = addresses.length >= MAX_ADDRESSES
  const add = () => setEditing({ kind: 'new', first: addresses.length === 0 })

  const makeDefault = (address: AddressResponse) =>
    setDefault.mutate(
      { data: { addressId: address.id } },
      {
        onSuccess: async () => {
          await refresh()
          toast.message('Dirección predeterminada actualizada.')
        },
        onError: (error) =>
          isGone(error) ? reportGone(error) : toast.message(toUserMessage(error)),
      },
    )

  return (
    <>
      <title>Mangateca · Direcciones</title>
      <div className="flex items-end justify-between gap-4">
        <h1 className="text-3xl font-extrabold tracking-tight">Direcciones</h1>
        {addresses.length > 0 && (
          <Button
            onClick={add}
            disabled={full}
            aria-describedby={full ? 'address-limit' : undefined}
          >
            <Plus aria-hidden="true" />
            Agregar dirección
          </Button>
        )}
      </div>
      {full && (
        <p id="address-limit" className="mt-2 text-end text-[0.8125rem] text-muted-foreground">
          Puedes guardar hasta 10 direcciones. Elimina una para agregar otra.
        </p>
      )}

      <div className="mt-8" aria-busy={query.isPending || undefined}>
        {query.isPending && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-44 rounded-2xl" />
            <Skeleton className="h-44 rounded-2xl" />
          </div>
        )}
        {query.isError && (
          <Alert
            tone="error"
            action={
              <Button variant="ghost" size="sm" onClick={() => void query.refetch()}>
                Reintentar
              </Button>
            }
          >
            {toUserMessage(query.error, { intent: 'load' })}
          </Alert>
        )}
        {query.isSuccess && addresses.length === 0 && (
          <div className="rounded-2xl bg-card px-6 py-16 text-center surface">
            <h2 className="text-lg font-bold">Aún no tienes direcciones</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Guárdalas aquí para elegirlas rápido al comprar.
            </p>
            <Button className="mt-6" onClick={add}>
              Agregar dirección
            </Button>
          </div>
        )}
        {addresses.length > 0 && (
          <ul aria-label="Direcciones guardadas" className="grid gap-4 sm:grid-cols-2">
            {addresses.map((address) => (
              <li key={address.id}>
                <AddressCard
                  variant="manage"
                  address={address}
                  onEdit={() => setEditing({ kind: 'edit', address })}
                  onDelete={() => setDeleting(address)}
                  onMakeDefault={() => makeDefault(address)}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      {editing && <AddressDialog editing={editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <DeleteAddressDialog
          address={deleting}
          others={addresses.length - 1}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  )
}
