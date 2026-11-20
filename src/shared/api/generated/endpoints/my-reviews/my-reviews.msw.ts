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
  CreateReviewRequest,
  MyReviewResponse,
  PageResponseMyReviewResponse,
  PageResponseReviewableProductResponse,
  UpdateReviewRequest
} from '../../model';


export const getListReviewableProductsResponseMock = (overrideResponse: Partial<Extract<PageResponseReviewableProductResponse, object>> = {}): PageResponseReviewableProductResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), lastDeliveredAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})

export const getListMyReviewsResponseMock = (overrideResponse: Partial<Extract<PageResponseMyReviewResponse, object>> = {}): PageResponseMyReviewResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({comment: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), editedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), hiddenReason: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), productTitle: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), rating: faker.helpers.arrayElement([faker.number.int(), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['VISIBLE','HIDDEN'] as const), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})

export const getCreateReviewResponseMock = (overrideResponse: Partial<Extract<MyReviewResponse, object>> = {}): MyReviewResponse => ({comment: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), editedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), hiddenReason: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), productTitle: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), rating: faker.helpers.arrayElement([faker.number.int(), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['VISIBLE','HIDDEN'] as const), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), ...overrideResponse})

export const getUpdateMyReviewResponseMock = (overrideResponse: Partial<Extract<MyReviewResponse, object>> = {}): MyReviewResponse => ({comment: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), editedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), hiddenReason: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), productTitle: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), rating: faker.helpers.arrayElement([faker.number.int(), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['VISIBLE','HIDDEN'] as const), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), ...overrideResponse})


export const getListReviewableProductsMockHandler = (overrideResponse?: PageResponseReviewableProductResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PageResponseReviewableProductResponse> | PageResponseReviewableProductResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/users/me/reviewable-products', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListReviewableProductsResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getListMyReviewsMockHandler = (overrideResponse?: PageResponseMyReviewResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PageResponseMyReviewResponse> | PageResponseMyReviewResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/users/me/reviews', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListMyReviewsResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getCreateReviewMockHandler = (overrideResponse?: MyReviewResponse | ((info: Parameters<HttpResponseResolver<PathParams, CreateReviewRequest>>[0]) => Promise<MyReviewResponse> | MyReviewResponse), options?: RequestHandlerOptions) => {
  return http.post<PathParams, CreateReviewRequest>('*/api/v1/users/me/reviews', async (info: Parameters<HttpResponseResolver<PathParams, CreateReviewRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getCreateReviewResponseMock(),
      { status: 201, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getDeleteMyReviewMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver<{ reviewId: string }>>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.delete<{ reviewId: string }>('*/api/v1/users/me/reviews/:reviewId', async (info: Parameters<HttpResponseResolver<{ reviewId: string }>>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 204
      })
  }, options)
}

export const getUpdateMyReviewMockHandler = (overrideResponse?: MyReviewResponse | ((info: Parameters<HttpResponseResolver<{ reviewId: string }, UpdateReviewRequest>>[0]) => Promise<MyReviewResponse> | MyReviewResponse), options?: RequestHandlerOptions) => {
  return http.put<{ reviewId: string }, UpdateReviewRequest>('*/api/v1/users/me/reviews/:reviewId', async (info: Parameters<HttpResponseResolver<{ reviewId: string }, UpdateReviewRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getUpdateMyReviewResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}
export const getMyReviewsMock = () => [
  getListReviewableProductsMockHandler(),
  getListMyReviewsMockHandler(),
  getCreateReviewMockHandler(),
  getDeleteMyReviewMockHandler(),
  getUpdateMyReviewMockHandler()
]
