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
  NamedResponse,
  NextVolumeResponse,
  OfferResponse,
  PageResponseProductSummaryResponse,
  PageResponseSeriesResponse,
  SeriesResponse
} from '../../model';


export const getListSeriesResponseNextVolumeResponseMock = (overrideResponse: Partial<NextVolumeResponse> = {}): NextVolumeResponse => ({...{productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), publicationDate: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 10), undefined]), volumeNumber: faker.helpers.arrayElement([faker.number.int(), undefined])}, ...overrideResponse});

export const getListSeriesResponseNamedResponseMock = (overrideResponse: Partial<NamedResponse> = {}): NamedResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getListSeriesResponseMock = (overrideResponse: Partial<Extract<PageResponseSeriesResponse, object>> = {}): PageResponseSeriesResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), genres: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), nextVolume: faker.helpers.arrayElement([{...getListSeriesResponseNextVolumeResponseMock()},null,]), publisher: faker.helpers.arrayElement([{...getListSeriesResponseNamedResponseMock()},null,]), type: faker.helpers.arrayElement([faker.helpers.arrayElement(['MANGA','LIBRO','COMIC'] as const), null]), volumeCount: faker.helpers.arrayElement([faker.number.int(), undefined])})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})

export const getGetSeriesResponseNextVolumeResponseMock = (overrideResponse: Partial<NextVolumeResponse> = {}): NextVolumeResponse => ({...{productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), publicationDate: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 10), undefined]), volumeNumber: faker.helpers.arrayElement([faker.number.int(), undefined])}, ...overrideResponse});

export const getGetSeriesResponseNamedResponseMock = (overrideResponse: Partial<NamedResponse> = {}): NamedResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getGetSeriesResponseMock = (overrideResponse: Partial<Extract<SeriesResponse, object>> = {}): SeriesResponse => ({authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), genres: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), nextVolume: faker.helpers.arrayElement([{...getGetSeriesResponseNextVolumeResponseMock()},null,]), publisher: faker.helpers.arrayElement([{...getGetSeriesResponseNamedResponseMock()},null,]), type: faker.helpers.arrayElement([faker.helpers.arrayElement(['MANGA','LIBRO','COMIC'] as const), null]), volumeCount: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})

export const getListSeriesVolumesResponseOfferResponseMock = (overrideResponse: Partial<OfferResponse> = {}): OfferResponse => ({...{endsAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), previousPrice: faker.helpers.arrayElement([faker.number.int(), undefined]), salePrice: faker.helpers.arrayElement([faker.number.int(), undefined])}, ...overrideResponse});

export const getListSeriesVolumesResponseNamedResponseMock = (overrideResponse: Partial<NamedResponse> = {}): NamedResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getListSeriesVolumesResponseMock = (overrideResponse: Partial<Extract<PageResponseProductSummaryResponse, object>> = {}): PageResponseProductSummaryResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({addedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), available: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), lowStock: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), offer: faker.helpers.arrayElement([{...getListSeriesVolumesResponseOfferResponseMock()},null,]), price: faker.helpers.arrayElement([faker.number.int(), undefined]), publicationDate: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 10), undefined]), rating: faker.helpers.arrayElement([{average: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined]), count: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), series: faker.helpers.arrayElement([{...getListSeriesVolumesResponseNamedResponseMock()},null,]), stockQuantity: faker.helpers.arrayElement([faker.number.int(), null]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), type: faker.helpers.arrayElement([faker.helpers.arrayElement(['MANGA','LIBRO','COMIC'] as const), undefined]), volumeNumber: faker.helpers.arrayElement([faker.number.int(), null])})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})


export const getListSeriesMockHandler = (overrideResponse?: PageResponseSeriesResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PageResponseSeriesResponse> | PageResponseSeriesResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/series', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListSeriesResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getGetSeriesMockHandler = (overrideResponse?: SeriesResponse | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<SeriesResponse> | SeriesResponse), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/series/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetSeriesResponseMock(),
      { status: 200
      })
  }, options)
}

export const getListSeriesVolumesMockHandler = (overrideResponse?: PageResponseProductSummaryResponse | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<PageResponseProductSummaryResponse> | PageResponseProductSummaryResponse), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/series/:id/volumes', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListSeriesVolumesResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}
export const getSeriesMock = () => [
  getListSeriesMockHandler(),
  getGetSeriesMockHandler(),
  getListSeriesVolumesMockHandler()
]
