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
  Customer,
  DecideReturnRequestRequest,
  PageResponseReturnRequestResponse,
  ReturnRequestResponse
} from '../../model';


export const getListReturnRequestsResponseCustomerMock = (overrideResponse: Partial<Customer> = {}): Customer => ({...{email: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getListReturnRequestsResponseMock = (overrideResponse: Partial<Extract<PageResponseReturnRequestResponse, object>> = {}): PageResponseReturnRequestResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({adminComment: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), comment: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), customer: faker.helpers.arrayElement([{...getListReturnRequestsResponseCustomerMock()},null,]), decidedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), decidedBy: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), deliveredAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), lines: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), orderLineId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), quantity: faker.helpers.arrayElement([faker.number.int({min: 1}), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), unitPrice: faker.helpers.arrayElement([faker.number.int(), undefined])})), undefined]), orderId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), reason: faker.helpers.arrayElement([faker.helpers.arrayElement(['DAMAGED','WRONG_ITEM','NOT_AS_DESCRIBED','CHANGED_MIND'] as const), undefined]), receivedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), refundAmount: faker.helpers.arrayElement([faker.number.int({min: 1}), undefined]), refundedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['PENDING','ACCEPTED','REJECTED','REFUNDED','REFUND_FAILED'] as const), undefined])})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})

export const getGetReturnRequestResponseCustomerMock = (overrideResponse: Partial<Customer> = {}): Customer => ({...{email: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getGetReturnRequestResponseMock = (overrideResponse: Partial<Extract<ReturnRequestResponse, object>> = {}): ReturnRequestResponse => ({adminComment: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), comment: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), customer: faker.helpers.arrayElement([{...getGetReturnRequestResponseCustomerMock()},null,]), decidedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), decidedBy: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), deliveredAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), lines: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), orderLineId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), quantity: faker.helpers.arrayElement([faker.number.int({min: 1}), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), unitPrice: faker.helpers.arrayElement([faker.number.int(), undefined])})), undefined]), orderId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), reason: faker.helpers.arrayElement([faker.helpers.arrayElement(['DAMAGED','WRONG_ITEM','NOT_AS_DESCRIBED','CHANGED_MIND'] as const), undefined]), receivedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), refundAmount: faker.helpers.arrayElement([faker.number.int({min: 1}), undefined]), refundedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['PENDING','ACCEPTED','REJECTED','REFUNDED','REFUND_FAILED'] as const), undefined]), ...overrideResponse})

export const getConfirmReturnReceiptResponseCustomerMock = (overrideResponse: Partial<Customer> = {}): Customer => ({...{email: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getConfirmReturnReceiptResponseMock = (overrideResponse: Partial<Extract<ReturnRequestResponse, object>> = {}): ReturnRequestResponse => ({adminComment: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), comment: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), customer: faker.helpers.arrayElement([{...getConfirmReturnReceiptResponseCustomerMock()},null,]), decidedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), decidedBy: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), deliveredAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), lines: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), orderLineId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), quantity: faker.helpers.arrayElement([faker.number.int({min: 1}), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), unitPrice: faker.helpers.arrayElement([faker.number.int(), undefined])})), undefined]), orderId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), reason: faker.helpers.arrayElement([faker.helpers.arrayElement(['DAMAGED','WRONG_ITEM','NOT_AS_DESCRIBED','CHANGED_MIND'] as const), undefined]), receivedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), refundAmount: faker.helpers.arrayElement([faker.number.int({min: 1}), undefined]), refundedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['PENDING','ACCEPTED','REJECTED','REFUNDED','REFUND_FAILED'] as const), undefined]), ...overrideResponse})

export const getDecideReturnRequestResponseCustomerMock = (overrideResponse: Partial<Customer> = {}): Customer => ({...{email: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getDecideReturnRequestResponseMock = (overrideResponse: Partial<Extract<ReturnRequestResponse, object>> = {}): ReturnRequestResponse => ({adminComment: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), comment: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), customer: faker.helpers.arrayElement([{...getDecideReturnRequestResponseCustomerMock()},null,]), decidedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), decidedBy: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), deliveredAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), lines: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), orderLineId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), quantity: faker.helpers.arrayElement([faker.number.int({min: 1}), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), unitPrice: faker.helpers.arrayElement([faker.number.int(), undefined])})), undefined]), orderId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), reason: faker.helpers.arrayElement([faker.helpers.arrayElement(['DAMAGED','WRONG_ITEM','NOT_AS_DESCRIBED','CHANGED_MIND'] as const), undefined]), receivedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), refundAmount: faker.helpers.arrayElement([faker.number.int({min: 1}), undefined]), refundedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['PENDING','ACCEPTED','REJECTED','REFUNDED','REFUND_FAILED'] as const), undefined]), ...overrideResponse})


export const getListReturnRequestsMockHandler = (overrideResponse?: PageResponseReturnRequestResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PageResponseReturnRequestResponse> | PageResponseReturnRequestResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/admin/return-requests', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListReturnRequestsResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getGetReturnRequestMockHandler = (overrideResponse?: ReturnRequestResponse | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<ReturnRequestResponse> | ReturnRequestResponse), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/admin/return-requests/:id', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetReturnRequestResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getConfirmReturnReceiptMockHandler = (overrideResponse?: ReturnRequestResponse | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<ReturnRequestResponse> | ReturnRequestResponse), options?: RequestHandlerOptions) => {
  return http.put<{ id: string }>('*/api/v1/admin/return-requests/:id/receipt', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getConfirmReturnReceiptResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getDecideReturnRequestMockHandler = (overrideResponse?: ReturnRequestResponse | ((info: Parameters<HttpResponseResolver<{ id: string }, DecideReturnRequestRequest>>[0]) => Promise<ReturnRequestResponse> | ReturnRequestResponse), options?: RequestHandlerOptions) => {
  return http.put<{ id: string }, DecideReturnRequestRequest>('*/api/v1/admin/return-requests/:id/status', async (info: Parameters<HttpResponseResolver<{ id: string }, DecideReturnRequestRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getDecideReturnRequestResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}
export const getAdminReturnsMock = () => [
  getListReturnRequestsMockHandler(),
  getGetReturnRequestMockHandler(),
  getConfirmReturnReceiptMockHandler(),
  getDecideReturnRequestMockHandler()
]
