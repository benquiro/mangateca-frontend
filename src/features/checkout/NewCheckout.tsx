import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'

import { cartKey, EMPTY_CART, useCart } from '@/features/cart'
import { isApiError } from '@/shared/api/api-error'
import { toUserMessage } from '@/shared/api/errors'
import { useCreateAddress } from '@/shared/api/generated/endpoints/addresses/addresses'
import {
  getGetMyOrderQueryKey,
  getListMyOrdersQueryKey,
  usePlaceOrder,
} from '@/shared/api/generated/endpoints/orders/orders'
import type {
  AddressRequest,
  AddressResponse,
  CartResponse,
  ShippingAddress,
} from '@/shared/api/generated/model'
import { AddressCard, AddressForm, NewAddressChoice } from '@/shared/domain/address'
import { OrderSummary } from '@/shared/domain/order/OrderSummary'
import { regionName } from '@/shared/lib/chile'
import { addressFormSchema, type AddressFormValues } from '@/shared/lib/schemas'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'

import { ReviewSection } from './ReviewSection'

const PRICE_CHANGED =
  'Algunos precios cambiaron desde que abriste el carrito. Revisa el nuevo total antes de continuar.'

function toAddressRequest(values: AddressFormValues): AddressRequest {
  return {
    recipient: values.recipient,
    phone: values.phone,
    region: values.region,
    commune: values.commune,
    street: values.street,
    complement: values.complement || null,
    postalCode: values.postalCode || null,
    makeDefault: values.makeDefault,
  }
}

function toShipping(values: AddressFormValues): ShippingAddress {
  return {
    recipient: values.recipient,
    phone: values.phone,
    region: regionName(values.region),
    commune: values.commune,
    street: values.street,
    additionalInfo: values.complement || null,
  }
}

function fromSaved(address: AddressResponse): ShippingAddress {
  return {
    recipient: address.recipient,
    phone: address.phone,
    region: regionName(address.region),
    commune: address.commune,
    street: address.street,
    additionalInfo: address.complement ?? null,
  }
}

interface NewCheckoutProps {
  cart: CartResponse
  /** Saved addresses, the default one first. */
  saved: AddressResponse[]
  /** The order exists: the cart is empty from now on, but this page must not send the customer back to it. */
  onPlaced: () => void
}

/** T19 with a cart: choose or write the address, review the lines and create the order. */
export function NewCheckout({ cart, saved, onPlaced }: NewCheckoutProps) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const cartQuery = useCart()
  const placeOrder = usePlaceOrder()
  const createAddress = useCreateAddress()
  const [choice, setChoice] = useState(saved[0]?.id ?? 'new')
  const [message, setMessage] = useState<string | null>(null)
  const [priceChanged, setPriceChanged] = useState(false)
  const [previousTotals, setPreviousTotals] = useState<Record<string, number>>({})
  const savedKey = useRef<string | null>(null)
  const chose = useRef(false)

  const form = useForm<AddressFormValues>({
    resolver: zodResolver(addressFormSchema),
    defaultValues: {
      recipient: '',
      phone: '',
      region: '' as AddressFormValues['region'],
      commune: '',
      street: '',
      complement: '',
      postalCode: '',
      save: true,
      makeDefault: false,
    },
  })

  // Choosing "Agregar una dirección nueva" moves the focus to its first field.
  const { setFocus } = form
  useEffect(() => {
    if (choice === 'new' && chose.current) setFocus('recipient')
  }, [choice, setFocus])

  const items = cart.items ?? []
  const busy = placeOrder.isPending || createAddress.isPending

  async function place(shippingAddress: ShippingAddress) {
    const order = await placeOrder.mutateAsync({
      data: { expectedTotal: cart.total ?? 0, shippingAddress },
    })
    onPlaced()
    queryClient.setQueryData(getGetMyOrderQueryKey(order.id ?? ''), order)
    navigate(`/checkout/${order.id}/payment`)
    queryClient.setQueryData(cartKey(true), EMPTY_CART)
    void queryClient.invalidateQueries({ queryKey: getListMyOrdersQueryKey() })
  }

  async function onError(error: unknown, before: CartResponse) {
    if (isApiError(error)) {
      if (error.type === 'cart-empty') {
        navigate('/cart')
        return
      }
      if (error.type === 'cart-not-purchasable') {
        await queryClient.invalidateQueries({ queryKey: cartKey(true) })
        navigate('/cart')
        return
      }
      if (error.type === 'order-total-changed') {
        const fresh = (await cartQuery.refetch()).data
        const previousOf = Object.fromEntries(
          (before.items ?? []).map((i) => [i.productId, i.subtotal]),
        )
        setPreviousTotals(
          Object.fromEntries(
            (fresh?.items ?? []).flatMap((item) => {
              const previous = previousOf[item.productId ?? '']
              return previous !== undefined && previous !== item.subtotal
                ? [[item.productId ?? '', previous]]
                : []
            }),
          ),
        )
        setPriceChanged(true)
        return
      }
    }
    setMessage(toUserMessage(error, { intent: 'save' }))
  }

  async function submitNew(values: AddressFormValues) {
    setMessage(null)
    setPriceChanged(false)
    try {
      const key = JSON.stringify(values)
      if (values.save && savedKey.current !== key) {
        await createAddress.mutateAsync({ data: toAddressRequest(values) })
        savedKey.current = key
      }
      await place(toShipping(values))
    } catch (error) {
      await onError(error, cart)
    }
  }

  async function submitSaved() {
    setMessage(null)
    setPriceChanged(false)
    const address = saved.find((candidate) => candidate.id === choice)
    if (!address) return
    try {
      await place(fromSaved(address))
    } catch (error) {
      await onError(error, cart)
    }
  }

  return (
    <>
      <title>Mangateca · Envío y revisión</title>
      <h1 className="pt-8 text-3xl font-extrabold tracking-tight">Envío y revisión</h1>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (busy) return
          void (choice === 'new' ? form.handleSubmit(submitNew)() : submitSaved())
        }}
        className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]"
      >
        <div className="min-w-0 space-y-12">
          <section aria-labelledby="addr-title">
            <h2 id="addr-title" className="text-lg font-bold">
              Dirección de envío
            </h2>
            {saved.length > 0 && (
              <fieldset className="mt-4">
                <legend className="sr-only">Elige dónde recibir tu pedido</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  {saved.map((address) => (
                    <AddressCard
                      key={address.id}
                      variant="choice"
                      address={address}
                      name="address"
                      value={address.id}
                      checked={choice === address.id}
                      onSelect={() => setChoice(address.id)}
                      editTo="/account/addresses"
                    />
                  ))}
                  <NewAddressChoice
                    name="address"
                    checked={choice === 'new'}
                    onSelect={() => {
                      chose.current = true
                      setChoice('new')
                    }}
                  />
                </div>
              </fieldset>
            )}
            {choice === 'new' && (
              <div className="mt-4">
                <AddressForm form={form} showSaveOption hideTitle={saved.length === 0} />
              </div>
            )}
          </section>
          <ReviewSection
            action={
              <Link
                to="/cart"
                className="text-sm font-semibold text-brand-ink underline-offset-4 hover:underline"
              >
                Editar carrito
              </Link>
            }
            lines={items.map((item) => ({
              id: item.productId ?? '',
              title: item.title ?? '',
              coverUrl: item.coverUrl,
              quantity: item.quantity ?? 1,
              total: item.subtotal ?? 0,
              previousTotal: previousTotals[item.productId ?? ''],
            }))}
          />
        </div>
        <OrderSummary
          title="Resumen"
          productsSubtotal={cart.productsSubtotal ?? 0}
          shippingCost={cart.shippingCost ?? 0}
          total={cart.total ?? 0}
          top={
            <>
              {priceChanged && (
                <Alert tone="warning" className="mt-4">
                  {PRICE_CHANGED}
                </Alert>
              )}
              {message && (
                <Alert tone="error" className="mt-4">
                  {message}
                </Alert>
              )}
            </>
          }
        >
          <Button
            type="submit"
            size="lg"
            fullWidth
            className="mt-6 h-11"
            busy={busy}
            busyLabel="Creando tu pedido…"
          >
            Continuar al pago
          </Button>
          <p className="mt-4 text-center text-xs leading-relaxed text-pretty text-muted-foreground">
            Guardamos tus productos durante 30 minutos para que completes el pago.
          </p>
        </OrderSummary>
      </form>
    </>
  )
}
