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
  AdminProductOfferRequest,
  AdminProductOfferResponse
} from '../../model';


export const getListProductOffersResponseMock = (): AdminProductOfferResponse[] => (Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({active: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), endsAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), previousPrice: faker.helpers.arrayElement([faker.number.int(), undefined]), salePrice: faker.helpers.arrayElement([faker.number.int(), undefined]), startsAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined])})))

export const getCreateProductOfferResponseMock = (overrideResponse: Partial<Extract<AdminProductOfferResponse, object>> = {}): AdminProductOfferResponse => ({active: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), endsAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), previousPrice: faker.helpers.arrayElement([faker.number.int(), undefined]), salePrice: faker.helpers.arrayElement([faker.number.int(), undefined]), startsAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), ...overrideResponse})

export const getUpdateProductOfferResponseMock = (overrideResponse: Partial<Extract<AdminProductOfferResponse, object>> = {}): AdminProductOfferResponse => ({active: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), endsAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), previousPrice: faker.helpers.arrayElement([faker.number.int(), undefined]), salePrice: faker.helpers.arrayElement([faker.number.int(), undefined]), startsAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), ...overrideResponse})


export const getListProductOffersMockHandler = (overrideResponse?: AdminProductOfferResponse[] | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<AdminProductOfferResponse[]> | AdminProductOfferResponse[]), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/admin/products/:id/offers', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListProductOffersResponseMock(),
      { status: 200
      })
  }, options)
}

export const getCreateProductOfferMockHandler = (overrideResponse?: AdminProductOfferResponse | ((info: Parameters<HttpResponseResolver<{ id: string }, AdminProductOfferRequest>>[0]) => Promise<AdminProductOfferResponse> | AdminProductOfferResponse), options?: RequestHandlerOptions) => {
  return http.post<{ id: string }, AdminProductOfferRequest>('*/api/v1/admin/products/:id/offers', async (info: Parameters<HttpResponseResolver<{ id: string }, AdminProductOfferRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getCreateProductOfferResponseMock(),
      { status: 201, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getDeleteProductOfferMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver<{ id: string; offerId: string }>>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.delete<{ id: string; offerId: string }>('*/api/v1/admin/products/:id/offers/:offerId', async (info: Parameters<HttpResponseResolver<{ id: string; offerId: string }>>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 204
      })
  }, options)
}

export const getUpdateProductOfferMockHandler = (overrideResponse?: AdminProductOfferResponse | ((info: Parameters<HttpResponseResolver<{ id: string; offerId: string }, AdminProductOfferRequest>>[0]) => Promise<AdminProductOfferResponse> | AdminProductOfferResponse), options?: RequestHandlerOptions) => {
  return http.put<{ id: string; offerId: string }, AdminProductOfferRequest>('*/api/v1/admin/products/:id/offers/:offerId', async (info: Parameters<HttpResponseResolver<{ id: string; offerId: string }, AdminProductOfferRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getUpdateProductOfferResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}
export const getAdminOffersMock = () => [
  getListProductOffersMockHandler(),
  getCreateProductOfferMockHandler(),
  getDeleteProductOfferMockHandler(),
  getUpdateProductOfferMockHandler()
]
