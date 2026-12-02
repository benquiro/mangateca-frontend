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
  AuthorProfileResponse,
  PageResponseNamedResponse,
  PublisherProfileResponse
} from '../../model';


export const getListAuthorsResponseMock = (overrideResponse: Partial<Extract<PageResponseNamedResponse, object>> = {}): PageResponseNamedResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})

export const getGetAuthorResponseMock = (overrideResponse: Partial<Extract<AuthorProfileResponse, object>> = {}): AuthorProfileResponse => ({biography: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), imageUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), publishedTitleCount: faker.helpers.arrayElement([faker.number.int(), undefined]), titlesByType: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({titleCount: faker.helpers.arrayElement([faker.number.int(), undefined]), type: faker.helpers.arrayElement([faker.helpers.arrayElement(['MANGA','LIBRO','COMIC'] as const), undefined])})), undefined]), ...overrideResponse})

export const getListGenresResponseMock = (overrideResponse: Partial<Extract<PageResponseNamedResponse, object>> = {}): PageResponseNamedResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})

export const getListPublishersResponseMock = (overrideResponse: Partial<Extract<PageResponseNamedResponse, object>> = {}): PageResponseNamedResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})

export const getGetPublisherResponseMock = (overrideResponse: Partial<Extract<PublisherProfileResponse, object>> = {}): PublisherProfileResponse => ({description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), imageUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), publishedTitleCount: faker.helpers.arrayElement([faker.number.int(), undefined]), titlesByType: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({titleCount: faker.helpers.arrayElement([faker.number.int(), undefined]), type: faker.helpers.arrayElement([faker.helpers.arrayElement(['MANGA','LIBRO','COMIC'] as const), undefined])})), undefined]), ...overrideResponse})


export const getListAuthorsMockHandler = (overrideResponse?: PageResponseNamedResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PageResponseNamedResponse> | PageResponseNamedResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/authors', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListAuthorsResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getGetAuthorMockHandler = (overrideResponse?: AuthorProfileResponse | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<AuthorProfileResponse> | AuthorProfileResponse), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/authors/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetAuthorResponseMock(),
      { status: 200
      })
  }, options)
}

export const getListGenresMockHandler = (overrideResponse?: PageResponseNamedResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PageResponseNamedResponse> | PageResponseNamedResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/genres', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListGenresResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getListPublishersMockHandler = (overrideResponse?: PageResponseNamedResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PageResponseNamedResponse> | PageResponseNamedResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/publishers', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListPublishersResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getGetPublisherMockHandler = (overrideResponse?: PublisherProfileResponse | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<PublisherProfileResponse> | PublisherProfileResponse), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/publishers/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetPublisherResponseMock(),
      { status: 200
      })
  }, options)
}
export const getClassificationsMock = () => [
  getListAuthorsMockHandler(),
  getGetAuthorMockHandler(),
  getListGenresMockHandler(),
  getListPublishersMockHandler(),
  getGetPublisherMockHandler()
]
