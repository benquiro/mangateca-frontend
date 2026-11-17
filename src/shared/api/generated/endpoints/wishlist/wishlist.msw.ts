import {
  faker
} from '@faker-js/faker';

import {
  HttpResponse,
  http
} from 'msw';
import type {
  HttpResponseResolver,
  RequestHandlerOptions
} from 'msw';

import type {
  PageResponseWishlistItemResponse,
  WishlistProductIdsResponse
} from '../../model';


export const getListWishlistItemsResponseMock = (overrideResponse: Partial<Extract<PageResponseWishlistItemResponse, object>> = {}): PageResponseWishlistItemResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({addedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), available: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), offer: faker.helpers.arrayElement([{endsAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), previousPrice: faker.helpers.arrayElement([faker.number.int(), undefined]), salePrice: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), price: faker.helpers.arrayElement([faker.number.int(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})

export const getFindWishlistedProductIdsResponseMock = (overrideResponse: Partial<Extract<WishlistProductIdsResponse, object>> = {}): WishlistProductIdsResponse => ({productIds: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => (faker.string.uuid())), undefined]), ...overrideResponse})


export const getListWishlistItemsMockHandler = (overrideResponse?: PageResponseWishlistItemResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PageResponseWishlistItemResponse> | PageResponseWishlistItemResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/users/me/wishlist-items', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListWishlistItemsResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getRemoveWishlistItemMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver<{ productId: string }>>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.delete<{ productId: string }>('*/api/v1/users/me/wishlist-items/:productId', async (info: Parameters<HttpResponseResolver<{ productId: string }>>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 204
      })
  }, options)
}

export const getAddWishlistItemMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver<{ productId: string }>>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.put<{ productId: string }>('*/api/v1/users/me/wishlist-items/:productId', async (info: Parameters<HttpResponseResolver<{ productId: string }>>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 204
      })
  }, options)
}

export const getFindWishlistedProductIdsMockHandler = (overrideResponse?: WishlistProductIdsResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<WishlistProductIdsResponse> | WishlistProductIdsResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/users/me/wishlist-product-ids', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getFindWishlistedProductIdsResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}
export const getWishlistMock = () => [
  getListWishlistItemsMockHandler(),
  getRemoveWishlistItemMockHandler(),
  getAddWishlistItemMockHandler(),
  getFindWishlistedProductIdsMockHandler()
]
