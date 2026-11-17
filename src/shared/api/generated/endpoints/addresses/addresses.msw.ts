import {
  faker
} from '@faker-js/faker';

import {
  HttpResponse,
  http
} from 'msw';
import type {
  HttpResponseResolver,
  PathParams,
  RequestHandlerOptions
} from 'msw';

import type {
  AddressRequest,
  AddressResponse,
  DefaultAddressRequest,
  PageResponseAddressResponse
} from '../../model';


export const getListMyAddressesResponseMock = (overrideResponse: Partial<Extract<PageResponseAddressResponse, object>> = {}): PageResponseAddressResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({commune: faker.string.alpha({length: {min: 10, max: 20}}), complement: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), createdAt: faker.date.past().toISOString().slice(0, 19) + 'Z', id: faker.string.uuid(), isDefault: faker.datatype.boolean(), phone: faker.string.alpha({length: {min: 10, max: 20}}), postalCode: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), recipient: faker.string.alpha({length: {min: 10, max: 20}}), region: faker.helpers.arrayElement(['AP','TA','AN','AT','CO','VS','RM','LI','ML','NB','BI','AR','LR','LL','AI','MA'] as const), street: faker.string.alpha({length: {min: 10, max: 20}}), updatedAt: faker.date.past().toISOString().slice(0, 19) + 'Z'})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})

export const getCreateAddressResponseMock = (overrideResponse: Partial<Extract<AddressResponse, object>> = {}): AddressResponse => ({commune: faker.string.alpha({length: {min: 10, max: 20}}), complement: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), createdAt: faker.date.past().toISOString().slice(0, 19) + 'Z', id: faker.string.uuid(), isDefault: faker.datatype.boolean(), phone: faker.string.alpha({length: {min: 10, max: 20}}), postalCode: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), recipient: faker.string.alpha({length: {min: 10, max: 20}}), region: faker.helpers.arrayElement(['AP','TA','AN','AT','CO','VS','RM','LI','ML','NB','BI','AR','LR','LL','AI','MA'] as const), street: faker.string.alpha({length: {min: 10, max: 20}}), updatedAt: faker.date.past().toISOString().slice(0, 19) + 'Z', ...overrideResponse})

export const getGetAddressResponseMock = (overrideResponse: Partial<Extract<AddressResponse, object>> = {}): AddressResponse => ({commune: faker.string.alpha({length: {min: 10, max: 20}}), complement: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), createdAt: faker.date.past().toISOString().slice(0, 19) + 'Z', id: faker.string.uuid(), isDefault: faker.datatype.boolean(), phone: faker.string.alpha({length: {min: 10, max: 20}}), postalCode: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), recipient: faker.string.alpha({length: {min: 10, max: 20}}), region: faker.helpers.arrayElement(['AP','TA','AN','AT','CO','VS','RM','LI','ML','NB','BI','AR','LR','LL','AI','MA'] as const), street: faker.string.alpha({length: {min: 10, max: 20}}), updatedAt: faker.date.past().toISOString().slice(0, 19) + 'Z', ...overrideResponse})

export const getUpdateAddressResponseMock = (overrideResponse: Partial<Extract<AddressResponse, object>> = {}): AddressResponse => ({commune: faker.string.alpha({length: {min: 10, max: 20}}), complement: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), createdAt: faker.date.past().toISOString().slice(0, 19) + 'Z', id: faker.string.uuid(), isDefault: faker.datatype.boolean(), phone: faker.string.alpha({length: {min: 10, max: 20}}), postalCode: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), recipient: faker.string.alpha({length: {min: 10, max: 20}}), region: faker.helpers.arrayElement(['AP','TA','AN','AT','CO','VS','RM','LI','ML','NB','BI','AR','LR','LL','AI','MA'] as const), street: faker.string.alpha({length: {min: 10, max: 20}}), updatedAt: faker.date.past().toISOString().slice(0, 19) + 'Z', ...overrideResponse})

export const getSetDefaultAddressResponseMock = (overrideResponse: Partial<Extract<AddressResponse, object>> = {}): AddressResponse => ({commune: faker.string.alpha({length: {min: 10, max: 20}}), complement: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), createdAt: faker.date.past().toISOString().slice(0, 19) + 'Z', id: faker.string.uuid(), isDefault: faker.datatype.boolean(), phone: faker.string.alpha({length: {min: 10, max: 20}}), postalCode: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), recipient: faker.string.alpha({length: {min: 10, max: 20}}), region: faker.helpers.arrayElement(['AP','TA','AN','AT','CO','VS','RM','LI','ML','NB','BI','AR','LR','LL','AI','MA'] as const), street: faker.string.alpha({length: {min: 10, max: 20}}), updatedAt: faker.date.past().toISOString().slice(0, 19) + 'Z', ...overrideResponse})


export const getListMyAddressesMockHandler = (overrideResponse?: PageResponseAddressResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PageResponseAddressResponse> | PageResponseAddressResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/users/me/addresses', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListMyAddressesResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getCreateAddressMockHandler = (overrideResponse?: AddressResponse | ((info: Parameters<HttpResponseResolver<PathParams, AddressRequest>>[0]) => Promise<AddressResponse> | AddressResponse), options?: RequestHandlerOptions) => {
  return http.post<PathParams, AddressRequest>('*/api/v1/users/me/addresses', async (info: Parameters<HttpResponseResolver<PathParams, AddressRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getCreateAddressResponseMock(),
      { status: 201
      })
  }, options)
}

export const getDeleteAddressMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver<{ addressId: string }>>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.delete<{ addressId: string }>('*/api/v1/users/me/addresses/:addressId', async (info: Parameters<HttpResponseResolver<{ addressId: string }>>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 204
      })
  }, options)
}

export const getGetAddressMockHandler = (overrideResponse?: AddressResponse | ((info: Parameters<HttpResponseResolver<{ addressId: string }>>[0]) => Promise<AddressResponse> | AddressResponse), options?: RequestHandlerOptions) => {
  return http.get<{ addressId: string }>('*/api/v1/users/me/addresses/:addressId', async (info: Parameters<HttpResponseResolver<{ addressId: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetAddressResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getUpdateAddressMockHandler = (overrideResponse?: AddressResponse | ((info: Parameters<HttpResponseResolver<{ addressId: string }, AddressRequest>>[0]) => Promise<AddressResponse> | AddressResponse), options?: RequestHandlerOptions) => {
  return http.put<{ addressId: string }, AddressRequest>('*/api/v1/users/me/addresses/:addressId', async (info: Parameters<HttpResponseResolver<{ addressId: string }, AddressRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getUpdateAddressResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getSetDefaultAddressMockHandler = (overrideResponse?: AddressResponse | ((info: Parameters<HttpResponseResolver<PathParams, DefaultAddressRequest>>[0]) => Promise<AddressResponse> | AddressResponse), options?: RequestHandlerOptions) => {
  return http.put<PathParams, DefaultAddressRequest>('*/api/v1/users/me/default-address', async (info: Parameters<HttpResponseResolver<PathParams, DefaultAddressRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getSetDefaultAddressResponseMock(),
      { status: 200
      })
  }, options)
}
export const getAddressesMock = () => [
  getListMyAddressesMockHandler(),
  getCreateAddressMockHandler(),
  getDeleteAddressMockHandler(),
  getGetAddressMockHandler(),
  getUpdateAddressMockHandler(),
  getSetDefaultAddressMockHandler()
]
