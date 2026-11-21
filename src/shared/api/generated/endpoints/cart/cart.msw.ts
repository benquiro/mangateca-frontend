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
  AddCartItemRequest,
  CartResponse,
  CreditResponse,
  GuestCartCreatedResponse,
  MergeGuestCartRequest,
  MergeGuestCartResponse,
  SetCartItemQuantityRequest
} from '../../model';


export const getGetMyCartResponseCreditResponseMock = (overrideResponse: Partial<CreditResponse> = {}): CreditResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getGetMyCartResponseMock = (overrideResponse: Partial<Extract<CartResponse, object>> = {}): CartResponse => ({items: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 50}) }, (_, i) => i + 1).map(() => ({authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), coverUrl: faker.helpers.arrayElement([faker.internet.url(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), publisher: faker.helpers.arrayElement([{...getGetMyCartResponseCreditResponseMock()},null,]), quantity: faker.helpers.arrayElement([faker.number.int({min: 1, max: 10}), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['AVAILABLE','INSUFFICIENT_STOCK','OUT_OF_STOCK','UNAVAILABLE'] as const), undefined]), subtotal: faker.helpers.arrayElement([faker.number.int(), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), unitPrice: faker.helpers.arrayElement([faker.number.int(), undefined])})), undefined]), missingForFreeShipping: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), productsSubtotal: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), shippingCost: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), total: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), totalQuantity: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})

export const getClearCartResponseCreditResponseMock = (overrideResponse: Partial<CreditResponse> = {}): CreditResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getClearCartResponseMock = (overrideResponse: Partial<Extract<CartResponse, object>> = {}): CartResponse => ({items: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 50}) }, (_, i) => i + 1).map(() => ({authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), coverUrl: faker.helpers.arrayElement([faker.internet.url(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), publisher: faker.helpers.arrayElement([{...getClearCartResponseCreditResponseMock()},null,]), quantity: faker.helpers.arrayElement([faker.number.int({min: 1, max: 10}), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['AVAILABLE','INSUFFICIENT_STOCK','OUT_OF_STOCK','UNAVAILABLE'] as const), undefined]), subtotal: faker.helpers.arrayElement([faker.number.int(), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), unitPrice: faker.helpers.arrayElement([faker.number.int(), undefined])})), undefined]), missingForFreeShipping: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), productsSubtotal: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), shippingCost: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), total: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), totalQuantity: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})

export const getAddCartItemResponseCreditResponseMock = (overrideResponse: Partial<CreditResponse> = {}): CreditResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getAddCartItemResponseMock = (overrideResponse: Partial<Extract<CartResponse, object>> = {}): CartResponse => ({items: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 50}) }, (_, i) => i + 1).map(() => ({authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), coverUrl: faker.helpers.arrayElement([faker.internet.url(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), publisher: faker.helpers.arrayElement([{...getAddCartItemResponseCreditResponseMock()},null,]), quantity: faker.helpers.arrayElement([faker.number.int({min: 1, max: 10}), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['AVAILABLE','INSUFFICIENT_STOCK','OUT_OF_STOCK','UNAVAILABLE'] as const), undefined]), subtotal: faker.helpers.arrayElement([faker.number.int(), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), unitPrice: faker.helpers.arrayElement([faker.number.int(), undefined])})), undefined]), missingForFreeShipping: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), productsSubtotal: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), shippingCost: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), total: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), totalQuantity: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})

export const getRemoveCartItemResponseCreditResponseMock = (overrideResponse: Partial<CreditResponse> = {}): CreditResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getRemoveCartItemResponseMock = (overrideResponse: Partial<Extract<CartResponse, object>> = {}): CartResponse => ({items: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 50}) }, (_, i) => i + 1).map(() => ({authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), coverUrl: faker.helpers.arrayElement([faker.internet.url(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), publisher: faker.helpers.arrayElement([{...getRemoveCartItemResponseCreditResponseMock()},null,]), quantity: faker.helpers.arrayElement([faker.number.int({min: 1, max: 10}), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['AVAILABLE','INSUFFICIENT_STOCK','OUT_OF_STOCK','UNAVAILABLE'] as const), undefined]), subtotal: faker.helpers.arrayElement([faker.number.int(), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), unitPrice: faker.helpers.arrayElement([faker.number.int(), undefined])})), undefined]), missingForFreeShipping: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), productsSubtotal: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), shippingCost: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), total: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), totalQuantity: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})

export const getSetCartItemQuantityResponseCreditResponseMock = (overrideResponse: Partial<CreditResponse> = {}): CreditResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getSetCartItemQuantityResponseMock = (overrideResponse: Partial<Extract<CartResponse, object>> = {}): CartResponse => ({items: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 50}) }, (_, i) => i + 1).map(() => ({authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), coverUrl: faker.helpers.arrayElement([faker.internet.url(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), publisher: faker.helpers.arrayElement([{...getSetCartItemQuantityResponseCreditResponseMock()},null,]), quantity: faker.helpers.arrayElement([faker.number.int({min: 1, max: 10}), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['AVAILABLE','INSUFFICIENT_STOCK','OUT_OF_STOCK','UNAVAILABLE'] as const), undefined]), subtotal: faker.helpers.arrayElement([faker.number.int(), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), unitPrice: faker.helpers.arrayElement([faker.number.int(), undefined])})), undefined]), missingForFreeShipping: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), productsSubtotal: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), shippingCost: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), total: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), totalQuantity: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})

export const getMergeGuestCartResponseCreditResponseMock = (overrideResponse: Partial<CreditResponse> = {}): CreditResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getMergeGuestCartResponseMock = (overrideResponse: Partial<Extract<MergeGuestCartResponse, object>> = {}): MergeGuestCartResponse => ({adjustedLines: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), reason: faker.helpers.arrayElement([faker.helpers.arrayElement(['LINE_MAXIMUM','STOCK','CART_FULL','UNAVAILABLE'] as const), undefined]), requestedQuantity: faker.helpers.arrayElement([faker.number.int(), undefined]), resultingQuantity: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined])})), cart: {items: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 50}) }, (_, i) => i + 1).map(() => ({authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), coverUrl: faker.helpers.arrayElement([faker.internet.url(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), publisher: faker.helpers.arrayElement([{...getMergeGuestCartResponseCreditResponseMock()},null,]), quantity: faker.helpers.arrayElement([faker.number.int({min: 1, max: 10}), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['AVAILABLE','INSUFFICIENT_STOCK','OUT_OF_STOCK','UNAVAILABLE'] as const), undefined]), subtotal: faker.helpers.arrayElement([faker.number.int(), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), unitPrice: faker.helpers.arrayElement([faker.number.int(), undefined])})), undefined]), missingForFreeShipping: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), productsSubtotal: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), shippingCost: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), total: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), totalQuantity: faker.helpers.arrayElement([faker.number.int(), undefined])}, ...overrideResponse})

export const getCreateGuestCartResponseCreditResponseMock = (overrideResponse: Partial<CreditResponse> = {}): CreditResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getCreateGuestCartResponseMock = (overrideResponse: Partial<Extract<GuestCartCreatedResponse, object>> = {}): GuestCartCreatedResponse => ({cart: {items: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 50}) }, (_, i) => i + 1).map(() => ({authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), coverUrl: faker.helpers.arrayElement([faker.internet.url(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), publisher: faker.helpers.arrayElement([{...getCreateGuestCartResponseCreditResponseMock()},null,]), quantity: faker.helpers.arrayElement([faker.number.int({min: 1, max: 10}), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['AVAILABLE','INSUFFICIENT_STOCK','OUT_OF_STOCK','UNAVAILABLE'] as const), undefined]), subtotal: faker.helpers.arrayElement([faker.number.int(), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), unitPrice: faker.helpers.arrayElement([faker.number.int(), undefined])})), undefined]), missingForFreeShipping: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), productsSubtotal: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), shippingCost: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), total: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), totalQuantity: faker.helpers.arrayElement([faker.number.int(), undefined])}, guestCartToken: faker.string.alpha({length: {min: 43, max: 43}}), ...overrideResponse})

export const getGetGuestCartResponseCreditResponseMock = (overrideResponse: Partial<CreditResponse> = {}): CreditResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getGetGuestCartResponseMock = (overrideResponse: Partial<Extract<CartResponse, object>> = {}): CartResponse => ({items: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 50}) }, (_, i) => i + 1).map(() => ({authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), coverUrl: faker.helpers.arrayElement([faker.internet.url(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), publisher: faker.helpers.arrayElement([{...getGetGuestCartResponseCreditResponseMock()},null,]), quantity: faker.helpers.arrayElement([faker.number.int({min: 1, max: 10}), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['AVAILABLE','INSUFFICIENT_STOCK','OUT_OF_STOCK','UNAVAILABLE'] as const), undefined]), subtotal: faker.helpers.arrayElement([faker.number.int(), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), unitPrice: faker.helpers.arrayElement([faker.number.int(), undefined])})), undefined]), missingForFreeShipping: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), productsSubtotal: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), shippingCost: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), total: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), totalQuantity: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})

export const getAddGuestCartItemResponseCreditResponseMock = (overrideResponse: Partial<CreditResponse> = {}): CreditResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getAddGuestCartItemResponseMock = (overrideResponse: Partial<Extract<CartResponse, object>> = {}): CartResponse => ({items: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 50}) }, (_, i) => i + 1).map(() => ({authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), coverUrl: faker.helpers.arrayElement([faker.internet.url(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), publisher: faker.helpers.arrayElement([{...getAddGuestCartItemResponseCreditResponseMock()},null,]), quantity: faker.helpers.arrayElement([faker.number.int({min: 1, max: 10}), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['AVAILABLE','INSUFFICIENT_STOCK','OUT_OF_STOCK','UNAVAILABLE'] as const), undefined]), subtotal: faker.helpers.arrayElement([faker.number.int(), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), unitPrice: faker.helpers.arrayElement([faker.number.int(), undefined])})), undefined]), missingForFreeShipping: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), productsSubtotal: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), shippingCost: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), total: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), totalQuantity: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})

export const getRemoveGuestCartItemResponseCreditResponseMock = (overrideResponse: Partial<CreditResponse> = {}): CreditResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getRemoveGuestCartItemResponseMock = (overrideResponse: Partial<Extract<CartResponse, object>> = {}): CartResponse => ({items: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 50}) }, (_, i) => i + 1).map(() => ({authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), coverUrl: faker.helpers.arrayElement([faker.internet.url(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), publisher: faker.helpers.arrayElement([{...getRemoveGuestCartItemResponseCreditResponseMock()},null,]), quantity: faker.helpers.arrayElement([faker.number.int({min: 1, max: 10}), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['AVAILABLE','INSUFFICIENT_STOCK','OUT_OF_STOCK','UNAVAILABLE'] as const), undefined]), subtotal: faker.helpers.arrayElement([faker.number.int(), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), unitPrice: faker.helpers.arrayElement([faker.number.int(), undefined])})), undefined]), missingForFreeShipping: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), productsSubtotal: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), shippingCost: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), total: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), totalQuantity: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})

export const getUpdateGuestCartItemResponseCreditResponseMock = (overrideResponse: Partial<CreditResponse> = {}): CreditResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getUpdateGuestCartItemResponseMock = (overrideResponse: Partial<Extract<CartResponse, object>> = {}): CartResponse => ({items: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 50}) }, (_, i) => i + 1).map(() => ({authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), coverUrl: faker.helpers.arrayElement([faker.internet.url(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), publisher: faker.helpers.arrayElement([{...getUpdateGuestCartItemResponseCreditResponseMock()},null,]), quantity: faker.helpers.arrayElement([faker.number.int({min: 1, max: 10}), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['AVAILABLE','INSUFFICIENT_STOCK','OUT_OF_STOCK','UNAVAILABLE'] as const), undefined]), subtotal: faker.helpers.arrayElement([faker.number.int(), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), unitPrice: faker.helpers.arrayElement([faker.number.int(), undefined])})), undefined]), missingForFreeShipping: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), productsSubtotal: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), shippingCost: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), total: faker.helpers.arrayElement([faker.number.int({min: 0}), undefined]), totalQuantity: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})


export const getGetMyCartMockHandler = (overrideResponse?: CartResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<CartResponse> | CartResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/carts/me', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetMyCartResponseMock(),
      { status: 200
      })
  }, options)
}

export const getClearCartMockHandler = (overrideResponse?: CartResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<CartResponse> | CartResponse), options?: RequestHandlerOptions) => {
  return http.delete('*/api/v1/carts/me/items', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getClearCartResponseMock(),
      { status: 200
      })
  }, options)
}

export const getAddCartItemMockHandler = (overrideResponse?: CartResponse | ((info: Parameters<HttpResponseResolver<PathParams, AddCartItemRequest>>[0]) => Promise<CartResponse> | CartResponse), options?: RequestHandlerOptions) => {
  return http.post<PathParams, AddCartItemRequest>('*/api/v1/carts/me/items', async (info: Parameters<HttpResponseResolver<PathParams, AddCartItemRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAddCartItemResponseMock(),
      { status: 200
      })
  }, options)
}

export const getRemoveCartItemMockHandler = (overrideResponse?: CartResponse | ((info: Parameters<HttpResponseResolver<{ productId: string }>>[0]) => Promise<CartResponse> | CartResponse), options?: RequestHandlerOptions) => {
  return http.delete<{ productId: string }>('*/api/v1/carts/me/items/:productId', async (info: Parameters<HttpResponseResolver<{ productId: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getRemoveCartItemResponseMock(),
      { status: 200
      })
  }, options)
}

export const getSetCartItemQuantityMockHandler = (overrideResponse?: CartResponse | ((info: Parameters<HttpResponseResolver<{ productId: string }, SetCartItemQuantityRequest>>[0]) => Promise<CartResponse> | CartResponse), options?: RequestHandlerOptions) => {
  return http.put<{ productId: string }, SetCartItemQuantityRequest>('*/api/v1/carts/me/items/:productId', async (info: Parameters<HttpResponseResolver<{ productId: string }, SetCartItemQuantityRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getSetCartItemQuantityResponseMock(),
      { status: 200
      })
  }, options)
}

export const getMergeGuestCartMockHandler = (overrideResponse?: MergeGuestCartResponse | ((info: Parameters<HttpResponseResolver<PathParams, MergeGuestCartRequest>>[0]) => Promise<MergeGuestCartResponse> | MergeGuestCartResponse), options?: RequestHandlerOptions) => {
  return http.post<PathParams, MergeGuestCartRequest>('*/api/v1/carts/me/merges', async (info: Parameters<HttpResponseResolver<PathParams, MergeGuestCartRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getMergeGuestCartResponseMock(),
      { status: 200
      })
  }, options)
}

export const getCreateGuestCartMockHandler = (overrideResponse?: GuestCartCreatedResponse | ((info: Parameters<HttpResponseResolver<PathParams, AddCartItemRequest>>[0]) => Promise<GuestCartCreatedResponse> | GuestCartCreatedResponse), options?: RequestHandlerOptions) => {
  return http.post<PathParams, AddCartItemRequest>('*/api/v1/guest-carts', async (info: Parameters<HttpResponseResolver<PathParams, AddCartItemRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getCreateGuestCartResponseMock(),
      { status: 201
      })
  }, options)
}

export const getGetGuestCartMockHandler = (overrideResponse?: CartResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<CartResponse> | CartResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/guest-carts/current', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetGuestCartResponseMock(),
      { status: 200
      })
  }, options)
}

export const getClearGuestCartMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.delete('*/api/v1/guest-carts/current/items', async (info: Parameters<HttpResponseResolver>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 204
      })
  }, options)
}

export const getAddGuestCartItemMockHandler = (overrideResponse?: CartResponse | ((info: Parameters<HttpResponseResolver<PathParams, AddCartItemRequest>>[0]) => Promise<CartResponse> | CartResponse), options?: RequestHandlerOptions) => {
  return http.post<PathParams, AddCartItemRequest>('*/api/v1/guest-carts/current/items', async (info: Parameters<HttpResponseResolver<PathParams, AddCartItemRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAddGuestCartItemResponseMock(),
      { status: 200
      })
  }, options)
}

export const getRemoveGuestCartItemMockHandler = (overrideResponse?: CartResponse | ((info: Parameters<HttpResponseResolver<{ productId: string }>>[0]) => Promise<CartResponse> | CartResponse), options?: RequestHandlerOptions) => {
  return http.delete<{ productId: string }>('*/api/v1/guest-carts/current/items/:productId', async (info: Parameters<HttpResponseResolver<{ productId: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getRemoveGuestCartItemResponseMock(),
      { status: 200
      })
  }, options)
}

export const getUpdateGuestCartItemMockHandler = (overrideResponse?: CartResponse | ((info: Parameters<HttpResponseResolver<{ productId: string }, SetCartItemQuantityRequest>>[0]) => Promise<CartResponse> | CartResponse), options?: RequestHandlerOptions) => {
  return http.put<{ productId: string }, SetCartItemQuantityRequest>('*/api/v1/guest-carts/current/items/:productId', async (info: Parameters<HttpResponseResolver<{ productId: string }, SetCartItemQuantityRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getUpdateGuestCartItemResponseMock(),
      { status: 200
      })
  }, options)
}
export const getCartMock = () => [
  getGetMyCartMockHandler(),
  getClearCartMockHandler(),
  getAddCartItemMockHandler(),
  getRemoveCartItemMockHandler(),
  getSetCartItemQuantityMockHandler(),
  getMergeGuestCartMockHandler(),
  getCreateGuestCartMockHandler(),
  getGetGuestCartMockHandler(),
  getClearGuestCartMockHandler(),
  getAddGuestCartItemMockHandler(),
  getRemoveGuestCartItemMockHandler(),
  getUpdateGuestCartItemMockHandler()
]
