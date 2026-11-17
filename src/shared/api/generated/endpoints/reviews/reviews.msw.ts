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
  PageResponsePublicReviewResponse
} from '../../model';


export const getListProductReviewsResponseMock = (overrideResponse: Partial<Extract<PageResponsePublicReviewResponse, object>> = {}): PageResponsePublicReviewResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({authorDisplayName: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), comment: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), editedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), rating: faker.helpers.arrayElement([faker.number.int(), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), verifiedPurchase: faker.helpers.arrayElement([faker.datatype.boolean(), undefined])})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})


export const getListProductReviewsMockHandler = (overrideResponse?: PageResponsePublicReviewResponse | ((info: Parameters<HttpResponseResolver<{ productId: string }>>[0]) => Promise<PageResponsePublicReviewResponse> | PageResponsePublicReviewResponse), options?: RequestHandlerOptions) => {
  return http.get<{ productId: string }>('*/api/v1/products/:productId/reviews', async (info: Parameters<HttpResponseResolver<{ productId: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListProductReviewsResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}
export const getReviewsMock = () => [
  getListProductReviewsMockHandler()
]
