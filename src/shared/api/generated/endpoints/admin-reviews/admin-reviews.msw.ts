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
  AdminReviewResponse,
  PageResponseAdminReviewResponse,
  ReviewStatusRequest
} from '../../model';


export const getAdminListReviewsResponseMock = (overrideResponse: Partial<Extract<PageResponseAdminReviewResponse, object>> = {}): PageResponseAdminReviewResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({authorDisplayName: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), authorId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), comment: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), editedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), hiddenAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), hiddenBy: faker.helpers.arrayElement([faker.string.uuid(), undefined]), hiddenByEmail: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), hiddenReason: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), productTitle: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), rating: faker.helpers.arrayElement([faker.number.int(), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['VISIBLE','HIDDEN'] as const), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})

export const getAdminChangeReviewStatusResponseMock = (overrideResponse: Partial<Extract<AdminReviewResponse, object>> = {}): AdminReviewResponse => ({authorDisplayName: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), authorId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), comment: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), editedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), hiddenAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), hiddenBy: faker.helpers.arrayElement([faker.string.uuid(), undefined]), hiddenByEmail: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), hiddenReason: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), productTitle: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), rating: faker.helpers.arrayElement([faker.number.int(), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['VISIBLE','HIDDEN'] as const), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), ...overrideResponse})


export const getAdminListReviewsMockHandler = (overrideResponse?: PageResponseAdminReviewResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PageResponseAdminReviewResponse> | PageResponseAdminReviewResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/admin/reviews', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminListReviewsResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminChangeReviewStatusMockHandler = (overrideResponse?: AdminReviewResponse | ((info: Parameters<HttpResponseResolver<{ reviewId: string }, ReviewStatusRequest>>[0]) => Promise<AdminReviewResponse> | AdminReviewResponse), options?: RequestHandlerOptions) => {
  return http.put<{ reviewId: string }, ReviewStatusRequest>('*/api/v1/admin/reviews/:reviewId/status', async (info: Parameters<HttpResponseResolver<{ reviewId: string }, ReviewStatusRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminChangeReviewStatusResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}
export const getAdminReviewsMock = () => [
  getAdminListReviewsMockHandler(),
  getAdminChangeReviewStatusMockHandler()
]
