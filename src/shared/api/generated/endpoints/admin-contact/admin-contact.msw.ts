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
  ContactMessageResponse,
  ContactMessageStatusRequest,
  PageResponseContactMessageSummaryResponse
} from '../../model';


export const getListContactMessagesResponseMock = (overrideResponse: Partial<Extract<PageResponseContactMessageSummaryResponse, object>> = {}): PageResponseContactMessageSummaryResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), email: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), handledAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), messageExcerpt: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), orderId: faker.helpers.arrayElement([faker.string.uuid(), null]), productId: faker.helpers.arrayElement([faker.string.uuid(), null]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['PENDING','HANDLED'] as const), undefined]), subject: faker.helpers.arrayElement([faker.helpers.arrayElement(['ORDER','SHIPPING','RETURN','PRODUCT','ACCOUNT','OTHER'] as const), undefined]), userId: faker.helpers.arrayElement([faker.string.uuid(), null])})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})

export const getGetContactMessageResponseMock = (overrideResponse: Partial<Extract<ContactMessageResponse, object>> = {}): ContactMessageResponse => ({createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), email: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), handledAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), message: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), orderId: faker.helpers.arrayElement([faker.string.uuid(), null]), productId: faker.helpers.arrayElement([faker.string.uuid(), null]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['PENDING','HANDLED'] as const), undefined]), subject: faker.helpers.arrayElement([faker.helpers.arrayElement(['ORDER','SHIPPING','RETURN','PRODUCT','ACCOUNT','OTHER'] as const), undefined]), userId: faker.helpers.arrayElement([faker.string.uuid(), null]), ...overrideResponse})

export const getUpdateContactMessageStatusResponseMock = (overrideResponse: Partial<Extract<ContactMessageResponse, object>> = {}): ContactMessageResponse => ({createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), email: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), handledAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), message: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), orderId: faker.helpers.arrayElement([faker.string.uuid(), null]), productId: faker.helpers.arrayElement([faker.string.uuid(), null]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['PENDING','HANDLED'] as const), undefined]), subject: faker.helpers.arrayElement([faker.helpers.arrayElement(['ORDER','SHIPPING','RETURN','PRODUCT','ACCOUNT','OTHER'] as const), undefined]), userId: faker.helpers.arrayElement([faker.string.uuid(), null]), ...overrideResponse})


export const getListContactMessagesMockHandler = (overrideResponse?: PageResponseContactMessageSummaryResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PageResponseContactMessageSummaryResponse> | PageResponseContactMessageSummaryResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/admin/contact-messages', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListContactMessagesResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getGetContactMessageMockHandler = (overrideResponse?: ContactMessageResponse | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<ContactMessageResponse> | ContactMessageResponse), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/admin/contact-messages/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetContactMessageResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getUpdateContactMessageStatusMockHandler = (overrideResponse?: ContactMessageResponse | ((info: Parameters<HttpResponseResolver<{ id: string }, ContactMessageStatusRequest>>[0]) => Promise<ContactMessageResponse> | ContactMessageResponse), options?: RequestHandlerOptions) => {
  return http.put<{ id: string }, ContactMessageStatusRequest>('*/api/v1/admin/contact-messages/:id/status', async (info: Parameters<HttpResponseResolver<{ id: string }, ContactMessageStatusRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getUpdateContactMessageStatusResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}
export const getAdminContactMock = () => [
  getListContactMessagesMockHandler(),
  getGetContactMessageMockHandler(),
  getUpdateContactMessageStatusMockHandler()
]
