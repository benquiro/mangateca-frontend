import type { AddressRequest, AddressResponse } from '@/shared/api/generated/model'
import type { AddressFormValues } from '@/shared/lib/schemas'

/** The form values as the API takes them: empty optional fields go as `null`. */
export function toAddressRequest(values: AddressFormValues): AddressRequest {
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

/** A saved address as form values, or an empty form. */
export function toAddressFormValues(address?: AddressResponse): AddressFormValues {
  return {
    recipient: address?.recipient ?? '',
    phone: address?.phone ?? '',
    region: (address?.region ?? '') as AddressFormValues['region'],
    commune: address?.commune ?? '',
    street: address?.street ?? '',
    complement: address?.complement ?? '',
    postalCode: address?.postalCode ?? '',
    save: true,
    makeDefault: address?.isDefault ?? false,
  }
}
