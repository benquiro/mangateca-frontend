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
  CreateReturnRequestRequest,
  Customer,
  ReturnRequestResponse
} from '../../model';


export const getCreateReturnRequestResponseCustomerMock = (overrideResponse: Partial<Customer> = {}): Customer => ({...{email: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), name: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined])}, ...overrideResponse});

export const getCreateReturnRequestResponseMock = (overrideResponse: Partial<Extract<ReturnRequestResponse, object>> = {}): ReturnRequestResponse => ({adminComment: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), comment: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), customer: faker.helpers.arrayElement([{...getCreateReturnRequestResponseCustomerMock()},null,]), decidedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), decidedBy: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), deliveredAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), lines: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), orderLineId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), quantity: faker.helpers.arrayElement([faker.number.int({min: 1}), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), unitPrice: faker.helpers.arrayElement([faker.number.int(), undefined])})), undefined]), orderId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), reason: faker.helpers.arrayElement([faker.helpers.arrayElement(['DAMAGED','WRONG_ITEM','NOT_AS_DESCRIBED','CHANGED_MIND'] as const), undefined]), receivedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), refundAmount: faker.helpers.arrayElement([faker.number.int({min: 1}), undefined]), refundedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['PENDING','ACCEPTED','REJECTED','REFUNDED','REFUND_FAILED'] as const), undefined]), ...overrideResponse})


export const getCreateReturnRequestMockHandler = (overrideResponse?: ReturnRequestResponse | ((info: Parameters<HttpResponseResolver<{ orderId: string }, CreateReturnRequestRequest>>[0]) => Promise<ReturnRequestResponse> | ReturnRequestResponse), options?: RequestHandlerOptions) => {
  return http.post<{ orderId: string }, CreateReturnRequestRequest>('*/api/v1/orders/:orderId/return-requests', async (info: Parameters<HttpResponseResolver<{ orderId: string }, CreateReturnRequestRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getCreateReturnRequestResponseMock(),
      { status: 201, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}
export const getReturnsMock = () => [
  getCreateReturnRequestMockHandler()
]
