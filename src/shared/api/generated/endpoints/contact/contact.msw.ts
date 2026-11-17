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
  ContactMessageReceiptResponse,
  SendContactMessageRequest
} from '../../model';


export const getSendContactMessageResponseMock = (overrideResponse: Partial<Extract<ContactMessageReceiptResponse, object>> = {}): ContactMessageReceiptResponse => ({createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['PENDING','HANDLED'] as const), undefined]), ...overrideResponse})


export const getSendContactMessageMockHandler = (overrideResponse?: ContactMessageReceiptResponse | ((info: Parameters<HttpResponseResolver<PathParams, SendContactMessageRequest>>[0]) => Promise<ContactMessageReceiptResponse> | ContactMessageReceiptResponse), options?: RequestHandlerOptions) => {
  return http.post<PathParams, SendContactMessageRequest>('*/api/v1/contact-messages', async (info: Parameters<HttpResponseResolver<PathParams, SendContactMessageRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getSendContactMessageResponseMock(),
      { status: 201, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}
export const getContactMock = () => [
  getSendContactMessageMockHandler()
]
