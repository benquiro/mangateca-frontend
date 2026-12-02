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
  AdminSeriesRequest,
  AdminSeriesResponse,
  NamedResponse,
  NextVolumeResponse,
  PageResponseAdminSeriesResponse
} from '../../model';


export const getAdminListSeriesResponseNextVolumeResponseMock = (overrideResponse: Partial<NextVolumeResponse> = {}): NextVolumeResponse => ({...{productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), publicationDate: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 10), undefined]), volumeNumber: faker.helpers.arrayElement([faker.number.int(), undefined])}, ...overrideResponse});

export const getAdminListSeriesResponseNamedResponseMock = (overrideResponse: Partial<NamedResponse> = {}): NamedResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getAdminListSeriesResponseMock = (overrideResponse: Partial<Extract<PageResponseAdminSeriesResponse, object>> = {}): PageResponseAdminSeriesResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), genres: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), nextVolume: faker.helpers.arrayElement([{...getAdminListSeriesResponseNextVolumeResponseMock()},null,]), productCount: faker.helpers.arrayElement([faker.number.int(), undefined]), publisher: faker.helpers.arrayElement([{...getAdminListSeriesResponseNamedResponseMock()},null,]), type: faker.helpers.arrayElement([faker.helpers.arrayElement(['MANGA','LIBRO','COMIC'] as const), null]), volumeCount: faker.helpers.arrayElement([faker.number.int(), undefined])})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})

export const getAdminCreateSeriesResponseNextVolumeResponseMock = (overrideResponse: Partial<NextVolumeResponse> = {}): NextVolumeResponse => ({...{productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), publicationDate: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 10), undefined]), volumeNumber: faker.helpers.arrayElement([faker.number.int(), undefined])}, ...overrideResponse});

export const getAdminCreateSeriesResponseNamedResponseMock = (overrideResponse: Partial<NamedResponse> = {}): NamedResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getAdminCreateSeriesResponseMock = (overrideResponse: Partial<Extract<AdminSeriesResponse, object>> = {}): AdminSeriesResponse => ({authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), genres: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), nextVolume: faker.helpers.arrayElement([{...getAdminCreateSeriesResponseNextVolumeResponseMock()},null,]), productCount: faker.helpers.arrayElement([faker.number.int(), undefined]), publisher: faker.helpers.arrayElement([{...getAdminCreateSeriesResponseNamedResponseMock()},null,]), type: faker.helpers.arrayElement([faker.helpers.arrayElement(['MANGA','LIBRO','COMIC'] as const), null]), volumeCount: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})

export const getAdminGetSeriesResponseNextVolumeResponseMock = (overrideResponse: Partial<NextVolumeResponse> = {}): NextVolumeResponse => ({...{productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), publicationDate: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 10), undefined]), volumeNumber: faker.helpers.arrayElement([faker.number.int(), undefined])}, ...overrideResponse});

export const getAdminGetSeriesResponseNamedResponseMock = (overrideResponse: Partial<NamedResponse> = {}): NamedResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getAdminGetSeriesResponseMock = (overrideResponse: Partial<Extract<AdminSeriesResponse, object>> = {}): AdminSeriesResponse => ({authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), genres: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), nextVolume: faker.helpers.arrayElement([{...getAdminGetSeriesResponseNextVolumeResponseMock()},null,]), productCount: faker.helpers.arrayElement([faker.number.int(), undefined]), publisher: faker.helpers.arrayElement([{...getAdminGetSeriesResponseNamedResponseMock()},null,]), type: faker.helpers.arrayElement([faker.helpers.arrayElement(['MANGA','LIBRO','COMIC'] as const), null]), volumeCount: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})

export const getAdminUpdateSeriesResponseNextVolumeResponseMock = (overrideResponse: Partial<NextVolumeResponse> = {}): NextVolumeResponse => ({...{productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), publicationDate: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 10), undefined]), volumeNumber: faker.helpers.arrayElement([faker.number.int(), undefined])}, ...overrideResponse});

export const getAdminUpdateSeriesResponseNamedResponseMock = (overrideResponse: Partial<NamedResponse> = {}): NamedResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getAdminUpdateSeriesResponseMock = (overrideResponse: Partial<Extract<AdminSeriesResponse, object>> = {}): AdminSeriesResponse => ({authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), genres: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), nextVolume: faker.helpers.arrayElement([{...getAdminUpdateSeriesResponseNextVolumeResponseMock()},null,]), productCount: faker.helpers.arrayElement([faker.number.int(), undefined]), publisher: faker.helpers.arrayElement([{...getAdminUpdateSeriesResponseNamedResponseMock()},null,]), type: faker.helpers.arrayElement([faker.helpers.arrayElement(['MANGA','LIBRO','COMIC'] as const), null]), volumeCount: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})


export const getAdminListSeriesMockHandler = (overrideResponse?: PageResponseAdminSeriesResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PageResponseAdminSeriesResponse> | PageResponseAdminSeriesResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/admin/series', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminListSeriesResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminCreateSeriesMockHandler = (overrideResponse?: AdminSeriesResponse | ((info: Parameters<HttpResponseResolver<PathParams, AdminSeriesRequest>>[0]) => Promise<AdminSeriesResponse> | AdminSeriesResponse), options?: RequestHandlerOptions) => {
  return http.post<PathParams, AdminSeriesRequest>('*/api/v1/admin/series', async (info: Parameters<HttpResponseResolver<PathParams, AdminSeriesRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminCreateSeriesResponseMock(),
      { status: 201, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminDeleteSeriesMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.delete<{ id: string }>('*/api/v1/admin/series/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 204
      })
  }, options)
}

export const getAdminGetSeriesMockHandler = (overrideResponse?: AdminSeriesResponse | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<AdminSeriesResponse> | AdminSeriesResponse), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/admin/series/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminGetSeriesResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminUpdateSeriesMockHandler = (overrideResponse?: AdminSeriesResponse | ((info: Parameters<HttpResponseResolver<{ id: string }, AdminSeriesRequest>>[0]) => Promise<AdminSeriesResponse> | AdminSeriesResponse), options?: RequestHandlerOptions) => {
  return http.put<{ id: string }, AdminSeriesRequest>('*/api/v1/admin/series/:id', async (info: Parameters<HttpResponseResolver<{ id: string }, AdminSeriesRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminUpdateSeriesResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}
export const getAdminSeriesMock = () => [
  getAdminListSeriesMockHandler(),
  getAdminCreateSeriesMockHandler(),
  getAdminDeleteSeriesMockHandler(),
  getAdminGetSeriesMockHandler(),
  getAdminUpdateSeriesMockHandler()
]
