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
  AdminProductDetailResponse,
  AdminProductImagesRequest,
  AdminProductRequest,
  AdminProductStatusRequest,
  NamedResponse,
  OfferResponse,
  PageResponseAdminProductSummaryResponse,
  ProductImageResponse
} from '../../model';


export const getAdminListProductsResponseOfferResponseMock = (overrideResponse: Partial<OfferResponse> = {}): OfferResponse => ({...{endsAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), previousPrice: faker.helpers.arrayElement([faker.number.int(), undefined]), salePrice: faker.helpers.arrayElement([faker.number.int(), undefined])}, ...overrideResponse});

export const getAdminListProductsResponseNamedResponseMock = (overrideResponse: Partial<NamedResponse> = {}): NamedResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getAdminListProductsResponseMock = (overrideResponse: Partial<Extract<PageResponseAdminProductSummaryResponse, object>> = {}): PageResponseAdminProductSummaryResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), offer: faker.helpers.arrayElement([{...getAdminListProductsResponseOfferResponseMock()},null,]), price: faker.helpers.arrayElement([faker.number.int(), undefined]), publisher: faker.helpers.arrayElement([{...getAdminListProductsResponseNamedResponseMock()},null,]), series: faker.helpers.arrayElement([{...getAdminListProductsResponseNamedResponseMock()},null,]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['DRAFT','PUBLISHED','UNPUBLISHED'] as const), undefined]), stockQuantity: faker.helpers.arrayElement([faker.number.int(), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), type: faker.helpers.arrayElement([faker.helpers.arrayElement(['MANGA','LIBRO','COMIC'] as const), undefined]), version: faker.helpers.arrayElement([faker.number.int(), undefined]), volumeNumber: faker.helpers.arrayElement([faker.number.int(), null])})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})

export const getAdminCreateProductResponseOfferResponseMock = (overrideResponse: Partial<OfferResponse> = {}): OfferResponse => ({...{endsAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), previousPrice: faker.helpers.arrayElement([faker.number.int(), undefined]), salePrice: faker.helpers.arrayElement([faker.number.int(), undefined])}, ...overrideResponse});

export const getAdminCreateProductResponseNamedResponseMock = (overrideResponse: Partial<NamedResponse> = {}): NamedResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getAdminCreateProductResponseMock = (overrideResponse: Partial<Extract<AdminProductDetailResponse, object>> = {}): AdminProductDetailResponse => ({authorRoles: faker.helpers.arrayElement([{
        [faker.string.alphanumeric(5)]: faker.helpers.arrayElement(['STORY','ART','STORY_AND_ART'] as const)
      }, undefined]), authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), firstPublishedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), genres: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), images: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), url: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), isbn: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), language: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), offer: faker.helpers.arrayElement([{...getAdminCreateProductResponseOfferResponseMock()},null,]), pageCount: faker.helpers.arrayElement([faker.number.int(), undefined]), price: faker.helpers.arrayElement([faker.number.int(), undefined]), publicationDate: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 10), undefined]), publisher: faker.helpers.arrayElement([{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, undefined]), series: faker.helpers.arrayElement([{...getAdminCreateProductResponseNamedResponseMock()},null,]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['DRAFT','PUBLISHED','UNPUBLISHED'] as const), undefined]), synopsis: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), type: faker.helpers.arrayElement([faker.helpers.arrayElement(['MANGA','LIBRO','COMIC'] as const), undefined]), updatedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), version: faker.helpers.arrayElement([faker.number.int(), undefined]), volumeNumber: faker.helpers.arrayElement([faker.number.int(), null]), ...overrideResponse})

export const getAdminGetProductResponseOfferResponseMock = (overrideResponse: Partial<OfferResponse> = {}): OfferResponse => ({...{endsAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), previousPrice: faker.helpers.arrayElement([faker.number.int(), undefined]), salePrice: faker.helpers.arrayElement([faker.number.int(), undefined])}, ...overrideResponse});

export const getAdminGetProductResponseNamedResponseMock = (overrideResponse: Partial<NamedResponse> = {}): NamedResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getAdminGetProductResponseMock = (overrideResponse: Partial<Extract<AdminProductDetailResponse, object>> = {}): AdminProductDetailResponse => ({authorRoles: faker.helpers.arrayElement([{
        [faker.string.alphanumeric(5)]: faker.helpers.arrayElement(['STORY','ART','STORY_AND_ART'] as const)
      }, undefined]), authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), firstPublishedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), genres: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), images: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), url: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), isbn: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), language: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), offer: faker.helpers.arrayElement([{...getAdminGetProductResponseOfferResponseMock()},null,]), pageCount: faker.helpers.arrayElement([faker.number.int(), undefined]), price: faker.helpers.arrayElement([faker.number.int(), undefined]), publicationDate: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 10), undefined]), publisher: faker.helpers.arrayElement([{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, undefined]), series: faker.helpers.arrayElement([{...getAdminGetProductResponseNamedResponseMock()},null,]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['DRAFT','PUBLISHED','UNPUBLISHED'] as const), undefined]), synopsis: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), type: faker.helpers.arrayElement([faker.helpers.arrayElement(['MANGA','LIBRO','COMIC'] as const), undefined]), updatedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), version: faker.helpers.arrayElement([faker.number.int(), undefined]), volumeNumber: faker.helpers.arrayElement([faker.number.int(), null]), ...overrideResponse})

export const getAdminReplaceProductResponseOfferResponseMock = (overrideResponse: Partial<OfferResponse> = {}): OfferResponse => ({...{endsAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), previousPrice: faker.helpers.arrayElement([faker.number.int(), undefined]), salePrice: faker.helpers.arrayElement([faker.number.int(), undefined])}, ...overrideResponse});

export const getAdminReplaceProductResponseNamedResponseMock = (overrideResponse: Partial<NamedResponse> = {}): NamedResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getAdminReplaceProductResponseMock = (overrideResponse: Partial<Extract<AdminProductDetailResponse, object>> = {}): AdminProductDetailResponse => ({authorRoles: faker.helpers.arrayElement([{
        [faker.string.alphanumeric(5)]: faker.helpers.arrayElement(['STORY','ART','STORY_AND_ART'] as const)
      }, undefined]), authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), firstPublishedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), genres: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), images: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), url: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), isbn: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), language: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), offer: faker.helpers.arrayElement([{...getAdminReplaceProductResponseOfferResponseMock()},null,]), pageCount: faker.helpers.arrayElement([faker.number.int(), undefined]), price: faker.helpers.arrayElement([faker.number.int(), undefined]), publicationDate: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 10), undefined]), publisher: faker.helpers.arrayElement([{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, undefined]), series: faker.helpers.arrayElement([{...getAdminReplaceProductResponseNamedResponseMock()},null,]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['DRAFT','PUBLISHED','UNPUBLISHED'] as const), undefined]), synopsis: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), type: faker.helpers.arrayElement([faker.helpers.arrayElement(['MANGA','LIBRO','COMIC'] as const), undefined]), updatedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), version: faker.helpers.arrayElement([faker.number.int(), undefined]), volumeNumber: faker.helpers.arrayElement([faker.number.int(), null]), ...overrideResponse})

export const getReplaceProductImagesResponseMock = (): ProductImageResponse[] => (Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), url: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})))

export const getAdminChangeProductStatusResponseOfferResponseMock = (overrideResponse: Partial<OfferResponse> = {}): OfferResponse => ({...{endsAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), previousPrice: faker.helpers.arrayElement([faker.number.int(), undefined]), salePrice: faker.helpers.arrayElement([faker.number.int(), undefined])}, ...overrideResponse});

export const getAdminChangeProductStatusResponseNamedResponseMock = (overrideResponse: Partial<NamedResponse> = {}): NamedResponse => ({...{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getAdminChangeProductStatusResponseMock = (overrideResponse: Partial<Extract<AdminProductDetailResponse, object>> = {}): AdminProductDetailResponse => ({authorRoles: faker.helpers.arrayElement([{
        [faker.string.alphanumeric(5)]: faker.helpers.arrayElement(['STORY','ART','STORY_AND_ART'] as const)
      }, undefined]), authors: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), firstPublishedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), genres: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), images: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({altText: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), url: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), isbn: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), language: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), offer: faker.helpers.arrayElement([{...getAdminChangeProductStatusResponseOfferResponseMock()},null,]), pageCount: faker.helpers.arrayElement([faker.number.int(), undefined]), price: faker.helpers.arrayElement([faker.number.int(), undefined]), publicationDate: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 10), undefined]), publisher: faker.helpers.arrayElement([{id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, undefined]), series: faker.helpers.arrayElement([{...getAdminChangeProductStatusResponseNamedResponseMock()},null,]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['DRAFT','PUBLISHED','UNPUBLISHED'] as const), undefined]), synopsis: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), type: faker.helpers.arrayElement([faker.helpers.arrayElement(['MANGA','LIBRO','COMIC'] as const), undefined]), updatedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), version: faker.helpers.arrayElement([faker.number.int(), undefined]), volumeNumber: faker.helpers.arrayElement([faker.number.int(), null]), ...overrideResponse})


export const getAdminListProductsMockHandler = (overrideResponse?: PageResponseAdminProductSummaryResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PageResponseAdminProductSummaryResponse> | PageResponseAdminProductSummaryResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/admin/products', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminListProductsResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminCreateProductMockHandler = (overrideResponse?: AdminProductDetailResponse | ((info: Parameters<HttpResponseResolver<PathParams, AdminProductRequest>>[0]) => Promise<AdminProductDetailResponse> | AdminProductDetailResponse), options?: RequestHandlerOptions) => {
  return http.post<PathParams, AdminProductRequest>('*/api/v1/admin/products', async (info: Parameters<HttpResponseResolver<PathParams, AdminProductRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminCreateProductResponseMock(),
      { status: 201, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminDeleteProductMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.delete<{ id: string }>('*/api/v1/admin/products/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 204
      })
  }, options)
}

export const getAdminGetProductMockHandler = (overrideResponse?: AdminProductDetailResponse | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<AdminProductDetailResponse> | AdminProductDetailResponse), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/admin/products/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminGetProductResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminReplaceProductMockHandler = (overrideResponse?: AdminProductDetailResponse | ((info: Parameters<HttpResponseResolver<{ id: string }, AdminProductRequest>>[0]) => Promise<AdminProductDetailResponse> | AdminProductDetailResponse), options?: RequestHandlerOptions) => {
  return http.put<{ id: string }, AdminProductRequest>('*/api/v1/admin/products/:id', async (info: Parameters<HttpResponseResolver<{ id: string }, AdminProductRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminReplaceProductResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getReplaceProductImagesMockHandler = (overrideResponse?: ProductImageResponse[] | ((info: Parameters<HttpResponseResolver<{ id: string }, AdminProductImagesRequest>>[0]) => Promise<ProductImageResponse[]> | ProductImageResponse[]), options?: RequestHandlerOptions) => {
  return http.put<{ id: string }, AdminProductImagesRequest>('*/api/v1/admin/products/:id/images', async (info: Parameters<HttpResponseResolver<{ id: string }, AdminProductImagesRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getReplaceProductImagesResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminChangeProductStatusMockHandler = (overrideResponse?: AdminProductDetailResponse | ((info: Parameters<HttpResponseResolver<{ id: string }, AdminProductStatusRequest>>[0]) => Promise<AdminProductDetailResponse> | AdminProductDetailResponse), options?: RequestHandlerOptions) => {
  return http.put<{ id: string }, AdminProductStatusRequest>('*/api/v1/admin/products/:id/status', async (info: Parameters<HttpResponseResolver<{ id: string }, AdminProductStatusRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminChangeProductStatusResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}
export const getAdminProductsMock = () => [
  getAdminListProductsMockHandler(),
  getAdminCreateProductMockHandler(),
  getAdminDeleteProductMockHandler(),
  getAdminGetProductMockHandler(),
  getAdminReplaceProductMockHandler(),
  getReplaceProductImagesMockHandler(),
  getAdminChangeProductStatusMockHandler()
]
