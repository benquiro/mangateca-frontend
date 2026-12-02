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
  AdminAuthorProfileRequest,
  AdminClassificationResponse,
  AdminGenreRequest,
  AdminNameRequest,
  AdminPublisherProfileRequest,
  AuthorProfileResponse,
  PageResponseAdminClassificationResponse,
  PublisherProfileResponse
} from '../../model';


export const getAdminListAuthorsResponseMock = (overrideResponse: Partial<Extract<PageResponseAdminClassificationResponse, object>> = {}): PageResponseAdminClassificationResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({biography: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), imageUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), productCount: faker.helpers.arrayElement([faker.number.int(), undefined])})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})

export const getAdminCreateAuthorResponseMock = (overrideResponse: Partial<Extract<AdminClassificationResponse, object>> = {}): AdminClassificationResponse => ({biography: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), imageUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), productCount: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})

export const getAdminGetAuthorResponseMock = (overrideResponse: Partial<Extract<AdminClassificationResponse, object>> = {}): AdminClassificationResponse => ({biography: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), imageUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), productCount: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})

export const getAdminRenameAuthorResponseMock = (overrideResponse: Partial<Extract<AdminClassificationResponse, object>> = {}): AdminClassificationResponse => ({biography: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), imageUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), productCount: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})

export const getUpdateAuthorProfileResponseMock = (overrideResponse: Partial<Extract<AuthorProfileResponse, object>> = {}): AuthorProfileResponse => ({biography: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), imageUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), publishedTitleCount: faker.helpers.arrayElement([faker.number.int(), undefined]), titlesByType: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({titleCount: faker.helpers.arrayElement([faker.number.int(), undefined]), type: faker.helpers.arrayElement([faker.helpers.arrayElement(['MANGA','LIBRO','COMIC'] as const), undefined])})), undefined]), ...overrideResponse})

export const getAdminListGenresResponseMock = (overrideResponse: Partial<Extract<PageResponseAdminClassificationResponse, object>> = {}): PageResponseAdminClassificationResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({biography: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), imageUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), productCount: faker.helpers.arrayElement([faker.number.int(), undefined])})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})

export const getAdminCreateGenreResponseMock = (overrideResponse: Partial<Extract<AdminClassificationResponse, object>> = {}): AdminClassificationResponse => ({biography: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), imageUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), productCount: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})

export const getAdminGetGenreResponseMock = (overrideResponse: Partial<Extract<AdminClassificationResponse, object>> = {}): AdminClassificationResponse => ({biography: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), imageUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), productCount: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})

export const getAdminRenameGenreResponseMock = (overrideResponse: Partial<Extract<AdminClassificationResponse, object>> = {}): AdminClassificationResponse => ({biography: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), imageUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), productCount: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})

export const getAdminListPublishersResponseMock = (overrideResponse: Partial<Extract<PageResponseAdminClassificationResponse, object>> = {}): PageResponseAdminClassificationResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({biography: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), imageUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), productCount: faker.helpers.arrayElement([faker.number.int(), undefined])})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})

export const getAdminCreatePublisherResponseMock = (overrideResponse: Partial<Extract<AdminClassificationResponse, object>> = {}): AdminClassificationResponse => ({biography: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), imageUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), productCount: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})

export const getAdminGetPublisherResponseMock = (overrideResponse: Partial<Extract<AdminClassificationResponse, object>> = {}): AdminClassificationResponse => ({biography: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), imageUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), productCount: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})

export const getAdminRenamePublisherResponseMock = (overrideResponse: Partial<Extract<AdminClassificationResponse, object>> = {}): AdminClassificationResponse => ({biography: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), imageUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), productCount: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})

export const getUpdatePublisherProfileResponseMock = (overrideResponse: Partial<Extract<PublisherProfileResponse, object>> = {}): PublisherProfileResponse => ({description: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), imageUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), publishedTitleCount: faker.helpers.arrayElement([faker.number.int(), undefined]), titlesByType: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({titleCount: faker.helpers.arrayElement([faker.number.int(), undefined]), type: faker.helpers.arrayElement([faker.helpers.arrayElement(['MANGA','LIBRO','COMIC'] as const), undefined])})), undefined]), ...overrideResponse})


export const getAdminListAuthorsMockHandler = (overrideResponse?: PageResponseAdminClassificationResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PageResponseAdminClassificationResponse> | PageResponseAdminClassificationResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/admin/authors', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminListAuthorsResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminCreateAuthorMockHandler = (overrideResponse?: AdminClassificationResponse | ((info: Parameters<HttpResponseResolver<PathParams, AdminNameRequest>>[0]) => Promise<AdminClassificationResponse> | AdminClassificationResponse), options?: RequestHandlerOptions) => {
  return http.post<PathParams, AdminNameRequest>('*/api/v1/admin/authors', async (info: Parameters<HttpResponseResolver<PathParams, AdminNameRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminCreateAuthorResponseMock(),
      { status: 201, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminDeleteAuthorMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.delete<{ id: string }>('*/api/v1/admin/authors/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 204
      })
  }, options)
}

export const getAdminGetAuthorMockHandler = (overrideResponse?: AdminClassificationResponse | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<AdminClassificationResponse> | AdminClassificationResponse), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/admin/authors/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminGetAuthorResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminRenameAuthorMockHandler = (overrideResponse?: AdminClassificationResponse | ((info: Parameters<HttpResponseResolver<{ id: string }, AdminNameRequest>>[0]) => Promise<AdminClassificationResponse> | AdminClassificationResponse), options?: RequestHandlerOptions) => {
  return http.put<{ id: string }, AdminNameRequest>('*/api/v1/admin/authors/:id', async (info: Parameters<HttpResponseResolver<{ id: string }, AdminNameRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminRenameAuthorResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getUpdateAuthorProfileMockHandler = (overrideResponse?: AuthorProfileResponse | ((info: Parameters<HttpResponseResolver<{ id: string }, AdminAuthorProfileRequest>>[0]) => Promise<AuthorProfileResponse> | AuthorProfileResponse), options?: RequestHandlerOptions) => {
  return http.put<{ id: string }, AdminAuthorProfileRequest>('*/api/v1/admin/authors/:id/profile', async (info: Parameters<HttpResponseResolver<{ id: string }, AdminAuthorProfileRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getUpdateAuthorProfileResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminListGenresMockHandler = (overrideResponse?: PageResponseAdminClassificationResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PageResponseAdminClassificationResponse> | PageResponseAdminClassificationResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/admin/genres', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminListGenresResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminCreateGenreMockHandler = (overrideResponse?: AdminClassificationResponse | ((info: Parameters<HttpResponseResolver<PathParams, AdminGenreRequest>>[0]) => Promise<AdminClassificationResponse> | AdminClassificationResponse), options?: RequestHandlerOptions) => {
  return http.post<PathParams, AdminGenreRequest>('*/api/v1/admin/genres', async (info: Parameters<HttpResponseResolver<PathParams, AdminGenreRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminCreateGenreResponseMock(),
      { status: 201, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminDeleteGenreMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.delete<{ id: string }>('*/api/v1/admin/genres/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 204
      })
  }, options)
}

export const getAdminGetGenreMockHandler = (overrideResponse?: AdminClassificationResponse | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<AdminClassificationResponse> | AdminClassificationResponse), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/admin/genres/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminGetGenreResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminRenameGenreMockHandler = (overrideResponse?: AdminClassificationResponse | ((info: Parameters<HttpResponseResolver<{ id: string }, AdminGenreRequest>>[0]) => Promise<AdminClassificationResponse> | AdminClassificationResponse), options?: RequestHandlerOptions) => {
  return http.put<{ id: string }, AdminGenreRequest>('*/api/v1/admin/genres/:id', async (info: Parameters<HttpResponseResolver<{ id: string }, AdminGenreRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminRenameGenreResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminListPublishersMockHandler = (overrideResponse?: PageResponseAdminClassificationResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PageResponseAdminClassificationResponse> | PageResponseAdminClassificationResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/admin/publishers', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminListPublishersResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminCreatePublisherMockHandler = (overrideResponse?: AdminClassificationResponse | ((info: Parameters<HttpResponseResolver<PathParams, AdminNameRequest>>[0]) => Promise<AdminClassificationResponse> | AdminClassificationResponse), options?: RequestHandlerOptions) => {
  return http.post<PathParams, AdminNameRequest>('*/api/v1/admin/publishers', async (info: Parameters<HttpResponseResolver<PathParams, AdminNameRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminCreatePublisherResponseMock(),
      { status: 201, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminDeletePublisherMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.delete<{ id: string }>('*/api/v1/admin/publishers/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 204
      })
  }, options)
}

export const getAdminGetPublisherMockHandler = (overrideResponse?: AdminClassificationResponse | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<AdminClassificationResponse> | AdminClassificationResponse), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/admin/publishers/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminGetPublisherResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminRenamePublisherMockHandler = (overrideResponse?: AdminClassificationResponse | ((info: Parameters<HttpResponseResolver<{ id: string }, AdminNameRequest>>[0]) => Promise<AdminClassificationResponse> | AdminClassificationResponse), options?: RequestHandlerOptions) => {
  return http.put<{ id: string }, AdminNameRequest>('*/api/v1/admin/publishers/:id', async (info: Parameters<HttpResponseResolver<{ id: string }, AdminNameRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminRenamePublisherResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getUpdatePublisherProfileMockHandler = (overrideResponse?: PublisherProfileResponse | ((info: Parameters<HttpResponseResolver<{ id: string }, AdminPublisherProfileRequest>>[0]) => Promise<PublisherProfileResponse> | PublisherProfileResponse), options?: RequestHandlerOptions) => {
  return http.put<{ id: string }, AdminPublisherProfileRequest>('*/api/v1/admin/publishers/:id/profile', async (info: Parameters<HttpResponseResolver<{ id: string }, AdminPublisherProfileRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getUpdatePublisherProfileResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}
export const getAdminClassificationsMock = () => [
  getAdminListAuthorsMockHandler(),
  getAdminCreateAuthorMockHandler(),
  getAdminDeleteAuthorMockHandler(),
  getAdminGetAuthorMockHandler(),
  getAdminRenameAuthorMockHandler(),
  getUpdateAuthorProfileMockHandler(),
  getAdminListGenresMockHandler(),
  getAdminCreateGenreMockHandler(),
  getAdminDeleteGenreMockHandler(),
  getAdminGetGenreMockHandler(),
  getAdminRenameGenreMockHandler(),
  getAdminListPublishersMockHandler(),
  getAdminCreatePublisherMockHandler(),
  getAdminDeletePublisherMockHandler(),
  getAdminGetPublisherMockHandler(),
  getAdminRenamePublisherMockHandler(),
  getUpdatePublisherProfileMockHandler()
]
