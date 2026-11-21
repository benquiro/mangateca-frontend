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
  OfferResponse,
  PageResponseProductSummaryResponse,
  ProductDetailResponse,
  ProductFacetsResponse,
  ProductSummaryResponse,
  SearchSuggestionsResponse,
  SeriesReferenceResponse
} from '../../model';


export const getGetProductFacetsResponseMock = (overrideResponse: Partial<Extract<ProductFacetsResponse, object>> = {}): ProductFacetsResponse => ({authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({count: faker.helpers.arrayElement([faker.number.int(), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), genres: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({count: faker.helpers.arrayElement([faker.number.int(), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), publishers: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({count: faker.helpers.arrayElement([faker.number.int(), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), series: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({count: faker.helpers.arrayElement([faker.number.int(), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), total: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})

export const getListProductsResponseOfferResponseMock = (overrideResponse: Partial<OfferResponse> = {}): OfferResponse => ({...{endsAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), previousPrice: faker.helpers.arrayElement([faker.number.int(), undefined]), salePrice: faker.helpers.arrayElement([faker.number.int(), undefined])}, ...overrideResponse});

export const getListProductsResponseNamedResponseMock = (overrideResponse: Partial<NamedResponse> = {}): NamedResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getListProductsResponseMock = (overrideResponse: Partial<Extract<PageResponseProductSummaryResponse, object>> = {}): PageResponseProductSummaryResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({addedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), available: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), lowStock: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), offer: faker.helpers.arrayElement([{...getListProductsResponseOfferResponseMock()},null,]), price: faker.helpers.arrayElement([faker.number.int(), undefined]), publicationDate: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 10), undefined]), rating: faker.helpers.arrayElement([{average: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined]), count: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), series: faker.helpers.arrayElement([{...getListProductsResponseNamedResponseMock()},null,]), stockQuantity: faker.helpers.arrayElement([faker.number.int(), null]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), type: faker.helpers.arrayElement([faker.helpers.arrayElement(['MANGA','LIBRO','COMIC'] as const), undefined]), volumeNumber: faker.helpers.arrayElement([faker.number.int(), null])})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})

export const getGetProductResponseOfferResponseMock = (overrideResponse: Partial<OfferResponse> = {}): OfferResponse => ({...{endsAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), previousPrice: faker.helpers.arrayElement([faker.number.int(), undefined]), salePrice: faker.helpers.arrayElement([faker.number.int(), undefined])}, ...overrideResponse});

export const getGetProductResponseSeriesReferenceResponseMock = (overrideResponse: Partial<SeriesReferenceResponse> = {}): SeriesReferenceResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), volumeCount: faker.helpers.arrayElement([faker.number.int(), undefined])}, ...overrideResponse});

export const getGetProductResponseMock = (overrideResponse: Partial<Extract<ProductDetailResponse, object>> = {}): ProductDetailResponse => ({authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), role: faker.helpers.arrayElement([faker.helpers.arrayElement(['STORY','ART','STORY_AND_ART'] as const), null])})), undefined]), available: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), genres: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), images: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), url: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), isbn: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), language: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), lowStock: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), offer: faker.helpers.arrayElement([{...getGetProductResponseOfferResponseMock()},null,]), pageCount: faker.helpers.arrayElement([faker.number.int(), undefined]), price: faker.helpers.arrayElement([faker.number.int(), undefined]), publicationDate: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 10), undefined]), publisher: faker.helpers.arrayElement([{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, undefined]), rating: faker.helpers.arrayElement([{average: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined]), count: faker.helpers.arrayElement([faker.number.int(), undefined]), distribution: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({count: faker.helpers.arrayElement([faker.number.int(), undefined]), stars: faker.helpers.arrayElement([faker.number.int(), undefined])})), undefined])}, undefined]), series: faker.helpers.arrayElement([{...getGetProductResponseSeriesReferenceResponseMock()},null,]), stockQuantity: faker.helpers.arrayElement([faker.number.int(), null]), synopsis: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), type: faker.helpers.arrayElement([faker.helpers.arrayElement(['MANGA','LIBRO','COMIC'] as const), undefined]), volumeNumber: faker.helpers.arrayElement([faker.number.int(), null]), ...overrideResponse})

export const getListRelatedProductsResponseOfferResponseMock = (overrideResponse: Partial<OfferResponse> = {}): OfferResponse => ({...{endsAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), previousPrice: faker.helpers.arrayElement([faker.number.int(), undefined]), salePrice: faker.helpers.arrayElement([faker.number.int(), undefined])}, ...overrideResponse});

export const getListRelatedProductsResponseNamedResponseMock = (overrideResponse: Partial<NamedResponse> = {}): NamedResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getListRelatedProductsResponseMock = (): ProductSummaryResponse[] => (Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({addedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), available: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), lowStock: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), offer: faker.helpers.arrayElement([{...getListRelatedProductsResponseOfferResponseMock()},null,]), price: faker.helpers.arrayElement([faker.number.int(), undefined]), publicationDate: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 10), undefined]), rating: faker.helpers.arrayElement([{average: faker.helpers.arrayElement([faker.number.float({fractionDigits: 2}), undefined]), count: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), series: faker.helpers.arrayElement([{...getListRelatedProductsResponseNamedResponseMock()},null,]), stockQuantity: faker.helpers.arrayElement([faker.number.int(), null]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), type: faker.helpers.arrayElement([faker.helpers.arrayElement(['MANGA','LIBRO','COMIC'] as const), undefined]), volumeNumber: faker.helpers.arrayElement([faker.number.int(), null])})))

export const getGetSearchSuggestionsResponseMock = (overrideResponse: Partial<Extract<SearchSuggestionsResponse, object>> = {}): SearchSuggestionsResponse => ({authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), series: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), titles: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), ...overrideResponse})


export const getGetProductFacetsMockHandler = (overrideResponse?: ProductFacetsResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<ProductFacetsResponse> | ProductFacetsResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/product-facets', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetProductFacetsResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getListProductsMockHandler = (overrideResponse?: PageResponseProductSummaryResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PageResponseProductSummaryResponse> | PageResponseProductSummaryResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/products', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListProductsResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getGetProductMockHandler = (overrideResponse?: ProductDetailResponse | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<ProductDetailResponse> | ProductDetailResponse), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/products/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetProductResponseMock(),
      { status: 200
      })
  }, options)
}

export const getListRelatedProductsMockHandler = (overrideResponse?: ProductSummaryResponse[] | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<ProductSummaryResponse[]> | ProductSummaryResponse[]), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/products/:id/related', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListRelatedProductsResponseMock(),
      { status: 200
      })
  }, options)
}

export const getGetSearchSuggestionsMockHandler = (overrideResponse?: SearchSuggestionsResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<SearchSuggestionsResponse> | SearchSuggestionsResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/search-suggestions', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetSearchSuggestionsResponseMock(),
      { status: 200
      })
  }, options)
}
export const getProductsMock = () => [
  getGetProductFacetsMockHandler(),
  getListProductsMockHandler(),
  getGetProductMockHandler(),
  getListRelatedProductsMockHandler(),
  getGetSearchSuggestionsMockHandler()
]
