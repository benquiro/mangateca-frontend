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
  AdminCollectionDetailResponse,
  AdminCollectionPositionRequest,
  AdminCollectionProductResponse,
  AdminCollectionProductsRequest,
  AdminCollectionRequest,
  AdminCollectionResponse,
  AdminCollectionStatusRequest,
  PageResponseAdminCollectionResponse
} from '../../model';


export const getListAdminCollectionsResponseMock = (overrideResponse: Partial<Extract<PageResponseAdminCollectionResponse, object>> = {}): PageResponseAdminCollectionResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({coverUrls: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => (faker.string.alpha({length: {min: 10, max: 20}}))), undefined]), createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), imageUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), position: faker.helpers.arrayElement([faker.number.int(), undefined]), productCount: faker.helpers.arrayElement([faker.number.int(), undefined]), slug: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['DRAFT','PUBLISHED'] as const), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), updatedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined])})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})

export const getCreateCollectionResponseMock = (overrideResponse: Partial<Extract<AdminCollectionResponse, object>> = {}): AdminCollectionResponse => ({coverUrls: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => (faker.string.alpha({length: {min: 10, max: 20}}))), undefined]), createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), imageUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), position: faker.helpers.arrayElement([faker.number.int(), undefined]), productCount: faker.helpers.arrayElement([faker.number.int(), undefined]), slug: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['DRAFT','PUBLISHED'] as const), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), updatedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), ...overrideResponse})

export const getGetAdminCollectionResponseMock = (overrideResponse: Partial<Extract<AdminCollectionDetailResponse, object>> = {}): AdminCollectionDetailResponse => ({createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), imageUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), position: faker.helpers.arrayElement([faker.number.int(), undefined]), products: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['DRAFT','PUBLISHED','UNPUBLISHED'] as const), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), slug: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['DRAFT','PUBLISHED'] as const), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), updatedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), ...overrideResponse})

export const getUpdateCollectionResponseMock = (overrideResponse: Partial<Extract<AdminCollectionResponse, object>> = {}): AdminCollectionResponse => ({coverUrls: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => (faker.string.alpha({length: {min: 10, max: 20}}))), undefined]), createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), imageUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), position: faker.helpers.arrayElement([faker.number.int(), undefined]), productCount: faker.helpers.arrayElement([faker.number.int(), undefined]), slug: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['DRAFT','PUBLISHED'] as const), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), updatedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), ...overrideResponse})

export const getMoveCollectionResponseMock = (overrideResponse: Partial<Extract<AdminCollectionResponse, object>> = {}): AdminCollectionResponse => ({coverUrls: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => (faker.string.alpha({length: {min: 10, max: 20}}))), undefined]), createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), imageUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), position: faker.helpers.arrayElement([faker.number.int(), undefined]), productCount: faker.helpers.arrayElement([faker.number.int(), undefined]), slug: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['DRAFT','PUBLISHED'] as const), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), updatedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), ...overrideResponse})

export const getReplaceCollectionProductsResponseMock = (): AdminCollectionProductResponse[] => (Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['DRAFT','PUBLISHED','UNPUBLISHED'] as const), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})))

export const getUpdateCollectionStatusResponseMock = (overrideResponse: Partial<Extract<AdminCollectionResponse, object>> = {}): AdminCollectionResponse => ({coverUrls: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => (faker.string.alpha({length: {min: 10, max: 20}}))), undefined]), createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), imageUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), position: faker.helpers.arrayElement([faker.number.int(), undefined]), productCount: faker.helpers.arrayElement([faker.number.int(), undefined]), slug: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['DRAFT','PUBLISHED'] as const), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), updatedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), ...overrideResponse})


export const getListAdminCollectionsMockHandler = (overrideResponse?: PageResponseAdminCollectionResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PageResponseAdminCollectionResponse> | PageResponseAdminCollectionResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/admin/collections', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListAdminCollectionsResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getCreateCollectionMockHandler = (overrideResponse?: AdminCollectionResponse | ((info: Parameters<HttpResponseResolver<PathParams, AdminCollectionRequest>>[0]) => Promise<AdminCollectionResponse> | AdminCollectionResponse), options?: RequestHandlerOptions) => {
  return http.post<PathParams, AdminCollectionRequest>('*/api/v1/admin/collections', async (info: Parameters<HttpResponseResolver<PathParams, AdminCollectionRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getCreateCollectionResponseMock(),
      { status: 201, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getDeleteCollectionMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.delete<{ id: string }>('*/api/v1/admin/collections/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 204
      })
  }, options)
}

export const getGetAdminCollectionMockHandler = (overrideResponse?: AdminCollectionDetailResponse | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<AdminCollectionDetailResponse> | AdminCollectionDetailResponse), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/admin/collections/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetAdminCollectionResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getUpdateCollectionMockHandler = (overrideResponse?: AdminCollectionResponse | ((info: Parameters<HttpResponseResolver<{ id: string }, AdminCollectionRequest>>[0]) => Promise<AdminCollectionResponse> | AdminCollectionResponse), options?: RequestHandlerOptions) => {
  return http.put<{ id: string }, AdminCollectionRequest>('*/api/v1/admin/collections/:id', async (info: Parameters<HttpResponseResolver<{ id: string }, AdminCollectionRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getUpdateCollectionResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getMoveCollectionMockHandler = (overrideResponse?: AdminCollectionResponse | ((info: Parameters<HttpResponseResolver<{ id: string }, AdminCollectionPositionRequest>>[0]) => Promise<AdminCollectionResponse> | AdminCollectionResponse), options?: RequestHandlerOptions) => {
  return http.put<{ id: string }, AdminCollectionPositionRequest>('*/api/v1/admin/collections/:id/position', async (info: Parameters<HttpResponseResolver<{ id: string }, AdminCollectionPositionRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getMoveCollectionResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getReplaceCollectionProductsMockHandler = (overrideResponse?: AdminCollectionProductResponse[] | ((info: Parameters<HttpResponseResolver<{ id: string }, AdminCollectionProductsRequest>>[0]) => Promise<AdminCollectionProductResponse[]> | AdminCollectionProductResponse[]), options?: RequestHandlerOptions) => {
  return http.put<{ id: string }, AdminCollectionProductsRequest>('*/api/v1/admin/collections/:id/products', async (info: Parameters<HttpResponseResolver<{ id: string }, AdminCollectionProductsRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getReplaceCollectionProductsResponseMock(),
      { status: 200
      })
  }, options)
}

export const getUpdateCollectionStatusMockHandler = (overrideResponse?: AdminCollectionResponse | ((info: Parameters<HttpResponseResolver<{ id: string }, AdminCollectionStatusRequest>>[0]) => Promise<AdminCollectionResponse> | AdminCollectionResponse), options?: RequestHandlerOptions) => {
  return http.put<{ id: string }, AdminCollectionStatusRequest>('*/api/v1/admin/collections/:id/status', async (info: Parameters<HttpResponseResolver<{ id: string }, AdminCollectionStatusRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getUpdateCollectionStatusResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}
export const getAdminCollectionsMock = () => [
  getListAdminCollectionsMockHandler(),
  getCreateCollectionMockHandler(),
  getDeleteCollectionMockHandler(),
  getGetAdminCollectionMockHandler(),
  getUpdateCollectionMockHandler(),
  getMoveCollectionMockHandler(),
  getReplaceCollectionProductsMockHandler(),
  getUpdateCollectionStatusMockHandler()
]
