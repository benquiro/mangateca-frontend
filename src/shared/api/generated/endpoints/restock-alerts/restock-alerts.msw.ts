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
  PageResponseRestockAlertResponse,
  ReadStatusRequest,
  RestockEmailPreferenceDto,
  RestockEmailPreferenceResponse,
  UnreadCountResponse
} from '../../model';


export const getListRestockAlertsResponseMock = (overrideResponse: Partial<Extract<PageResponseRestockAlertResponse, object>> = {}): PageResponseRestockAlertResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({available: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), read: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})

export const getCountUnreadRestockAlertsResponseMock = (overrideResponse: Partial<Extract<UnreadCountResponse, object>> = {}): UnreadCountResponse => ({unreadCount: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})

export const getGetRestockEmailPreferenceResponseMock = (overrideResponse: Partial<Extract<RestockEmailPreferenceResponse, object>> = {}): RestockEmailPreferenceResponse => ({enabled: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), ...overrideResponse})

export const getUpdateRestockEmailPreferenceResponseMock = (overrideResponse: Partial<Extract<RestockEmailPreferenceResponse, object>> = {}): RestockEmailPreferenceResponse => ({enabled: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), ...overrideResponse})


export const getListRestockAlertsMockHandler = (overrideResponse?: PageResponseRestockAlertResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PageResponseRestockAlertResponse> | PageResponseRestockAlertResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/users/me/restock-alerts', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListRestockAlertsResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getMarkAllRestockAlertsReadMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver<PathParams, ReadStatusRequest>>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.put<PathParams, ReadStatusRequest>('*/api/v1/users/me/restock-alerts/read-status', async (info: Parameters<HttpResponseResolver<PathParams, ReadStatusRequest>>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 204
      })
  }, options)
}

export const getCountUnreadRestockAlertsMockHandler = (overrideResponse?: UnreadCountResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<UnreadCountResponse> | UnreadCountResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/users/me/restock-alerts/unread-count', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getCountUnreadRestockAlertsResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getMarkRestockAlertReadMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver<{ alertId: string }, ReadStatusRequest>>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.put<{ alertId: string }, ReadStatusRequest>('*/api/v1/users/me/restock-alerts/:alertId/read-status', async (info: Parameters<HttpResponseResolver<{ alertId: string }, ReadStatusRequest>>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 204
      })
  }, options)
}

export const getGetRestockEmailPreferenceMockHandler = (overrideResponse?: RestockEmailPreferenceResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<RestockEmailPreferenceResponse> | RestockEmailPreferenceResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/users/me/restock-email-preference', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetRestockEmailPreferenceResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getUpdateRestockEmailPreferenceMockHandler = (overrideResponse?: RestockEmailPreferenceResponse | ((info: Parameters<HttpResponseResolver<PathParams, RestockEmailPreferenceDto>>[0]) => Promise<RestockEmailPreferenceResponse> | RestockEmailPreferenceResponse), options?: RequestHandlerOptions) => {
  return http.put<PathParams, RestockEmailPreferenceDto>('*/api/v1/users/me/restock-email-preference', async (info: Parameters<HttpResponseResolver<PathParams, RestockEmailPreferenceDto>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getUpdateRestockEmailPreferenceResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}
export const getRestockAlertsMock = () => [
  getListRestockAlertsMockHandler(),
  getMarkAllRestockAlertsReadMockHandler(),
  getCountUnreadRestockAlertsMockHandler(),
  getMarkRestockAlertReadMockHandler(),
  getGetRestockEmailPreferenceMockHandler(),
  getUpdateRestockEmailPreferenceMockHandler()
]
