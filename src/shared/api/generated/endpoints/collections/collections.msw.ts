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
  CollectionResponse,
  NamedResponse,
  OfferResponse,
  PageResponseCollectionSummaryResponse
} from '../../model';


export const getListCollectionsResponseMock = (overrideResponse: Partial<Extract<PageResponseCollectionSummaryResponse, object>> = {}): PageResponseCollectionSummaryResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), imageUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), position: faker.helpers.arrayElement([faker.number.int(), undefined]), slug: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})

export const getGetCollectionResponseOfferResponseMock = (overrideResponse: Partial<OfferResponse> = {}): OfferResponse => ({...{endsAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), previousPrice: faker.helpers.arrayElement([faker.number.int(), undefined]), salePrice: faker.helpers.arrayElement([faker.number.int(), undefined])}, ...overrideResponse});

export const getGetCollectionResponseNamedResponseMock = (overrideResponse: Partial<NamedResponse> = {}): NamedResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getGetCollectionResponseMock = (overrideResponse: Partial<Extract<CollectionResponse, object>> = {}): CollectionResponse => ({description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), imageUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), position: faker.helpers.arrayElement([faker.number.int(), undefined]), products: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({addedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), available: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), lowStock: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), offer: faker.helpers.arrayElement([{...getGetCollectionResponseOfferResponseMock()},null,]), price: faker.helpers.arrayElement([faker.number.int(), undefined]), publicationDate: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 10), undefined]), rating: faker.helpers.arrayElement([{average: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined]), count: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), series: faker.helpers.arrayElement([{...getGetCollectionResponseNamedResponseMock()},null,]), stockQuantity: faker.helpers.arrayElement([faker.number.int(), null]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), type: faker.helpers.arrayElement([faker.helpers.arrayElement(['MANGA','LIBRO','COMIC'] as const), undefined]), volumeNumber: faker.helpers.arrayElement([faker.number.int(), null])})), undefined]), slug: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), ...overrideResponse})


export const getListCollectionsMockHandler = (overrideResponse?: PageResponseCollectionSummaryResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PageResponseCollectionSummaryResponse> | PageResponseCollectionSummaryResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/collections', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListCollectionsResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getGetCollectionMockHandler = (overrideResponse?: CollectionResponse | ((info: Parameters<HttpResponseResolver<{ slug: string }>>[0]) => Promise<CollectionResponse> | CollectionResponse), options?: RequestHandlerOptions) => {
  return http.get<{ slug: string }>('*/api/v1/collections/:slug', async (info: Parameters<HttpResponseResolver<{ slug: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetCollectionResponseMock(),
      { status: 200
      })
  }, options)
}
export const getCollectionsMock = () => [
  getListCollectionsMockHandler(),
  getGetCollectionMockHandler()
]
