import { Plus } from 'lucide-react'
import { Link } from 'react-router'

import { ChoiceControl } from '@/shared/ui/choice'
import { regionName } from '@/shared/lib/chile'
import { cn } from '@/shared/lib/utils'

/** The fields of `AddressResponse` and of the order's `ShippingAddress` that a card shows. */
export interface AddressView {
  recipient?: string
  street?: string
  /** `complement` in `AddressResponse`. */
  complement?: string | null
  /** The same field in the order's `ShippingAddress`. */
  additionalInfo?: string | null
  commune?: string
  /** A region code (`RM`) or its name: both are shown as the name. */
  region?: string
  phone?: string
  isDefault?: boolean
}

function Lines({ address }: { address: AddressView }) {
  const street = [address.street, address.complement ?? address.additionalInfo]
    .filter(Boolean)
    .join(', ')
  const place = [address.commune, address.region ? regionName(address.region) : null]
    .filter(Boolean)
    .join(', ')
  return (
    <>
      <span className="block text-muted-foreground">{street}</span>
      <span className="block text-muted-foreground">{place}</span>
      {address.phone && (
        <span className="block text-muted-foreground tabular-nums">{address.phone}</span>
      )}
    </>
  )
}

interface ChoiceProps {
  variant: 'choice'
  address: AddressView
  name: string
  value: string
  checked: boolean
  onSelect: () => void
  /** Where "Editar" goes. */
  editTo: string
}

interface ReadonlyProps {
  variant: 'readonly'
  address: AddressView
}

interface InlineProps {
  variant: 'inline'
  address: AddressView
}

interface ManageProps {
  variant: 'manage'
  address: AddressView
  onEdit: () => void
  onDelete: () => void
  /** Only offered on the addresses that are not the default. */
  onMakeDefault: () => void
}

const tag = 'rounded-sm bg-accent px-1.5 py-0.5 text-[0.6875rem] font-bold text-brand-ink'

const action = 'rounded-sm text-[0.8125rem] font-semibold underline-offset-4 hover:underline'

/** An address as a choice card, a managed card, a four-line block or one line with `·`. */
export function AddressCard(props: ChoiceProps | ManageProps | ReadonlyProps | InlineProps) {
  const { address } = props

  if (props.variant === 'manage') {
    return (
      <div className="flex h-full flex-col rounded-2xl bg-card p-6 text-sm leading-relaxed surface">
        <p className="flex flex-wrap items-center gap-2">
          <span className="font-bold">{address.recipient}</span>
          {address.isDefault && <span className={tag}>Predeterminada</span>}
        </p>
        <p className="mt-1">
          <Lines address={address} />
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-5">
          <button
            type="button"
            className={cn(action, 'text-brand-ink')}
            aria-label={`Editar ${address.street}`}
            onClick={props.onEdit}
          >
            Editar
          </button>
          <button
            type="button"
            className={cn(action, 'text-muted-foreground hover:text-foreground')}
            aria-label={`Eliminar ${address.street}`}
            onClick={props.onDelete}
          >
            Eliminar
          </button>
          {!address.isDefault && (
            <button
              type="button"
              className={cn(action, 'ms-auto text-muted-foreground hover:text-foreground')}
              aria-label={`Usar como predeterminada ${address.street}`}
              onClick={props.onMakeDefault}
            >
              Usar como predeterminada
            </button>
          )}
        </div>
      </div>
    )
  }

  if (props.variant === 'inline') {
    const street = [address.street, address.complement ?? address.additionalInfo]
      .filter(Boolean)
      .join(', ')
    const place = [address.commune, address.region ? regionName(address.region) : null]
      .filter(Boolean)
      .join(', ')
    return (
      <p className="leading-relaxed text-muted-foreground">
        {address.recipient} · {street}
        <br />
        {place}
      </p>
    )
  }

  if (props.variant === 'readonly') {
    return (
      <div className="rounded-2xl bg-card p-5 text-sm leading-relaxed surface">
        <p className="font-bold">{address.recipient}</p>
        <Lines address={address} />
      </div>
    )
  }

  const { name, value, checked, onSelect, editTo } = props
  return (
    <div className="relative">
      <label
        className={cn(
          'block cursor-pointer rounded-xl bg-card p-5 shadow-border transition-shadow duration-150 ease-out',
          'hover:shadow-border-hover has-[input:checked]:shadow-[0_0_0_2px_var(--foreground)]',
          'has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring',
        )}
      >
        <span className="flex items-start gap-3">
          <span className="mt-0.5">
            <ChoiceControl
              type="radio"
              name={name}
              value={value}
              checked={checked}
              onChange={onSelect}
            />
          </span>
          <span className="min-w-0 flex-1 text-sm leading-relaxed">
            <span className="flex flex-wrap items-center gap-2 pe-14">
              <span className="font-bold">{address.recipient}</span>
              {address.isDefault && <span className={tag}>Predeterminada</span>}
            </span>
            <Lines address={address} />
          </span>
        </span>
      </label>
      {/* Outside the label, so the radio's name is the address alone and "Editar" has its own target. */}
      <Link
        to={editTo}
        aria-label={`Editar la dirección de ${address.recipient}`}
        className="absolute end-3 top-3 rounded-sm p-2 text-[0.8125rem] font-semibold text-brand-ink underline-offset-4 hover:underline"
      >
        Editar
      </Link>
    </div>
  )
}

/** "+ Agregar una dirección nueva": the last choice, across the full width. */
export function NewAddressChoice({
  name,
  checked,
  onSelect,
}: {
  name: string
  checked: boolean
  onSelect: () => void
}) {
  return (
    <label
      className={cn(
        'col-span-full flex cursor-pointer items-center gap-3 rounded-xl bg-card px-5 py-4 text-sm font-semibold shadow-border transition-shadow duration-150 ease-out',
        'hover:shadow-border-hover has-[input:checked]:shadow-[0_0_0_2px_var(--foreground)]',
        'has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring',
      )}
    >
      <ChoiceControl type="radio" name={name} value="new" checked={checked} onChange={onSelect} />
      <Plus aria-hidden="true" className="size-4 text-muted-foreground" />
      Agregar una dirección nueva
    </label>
  )
}
