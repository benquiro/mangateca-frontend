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
  PageResponseAdminAuditEntryResponse
} from '../../model';


export const getAdminListAuditEntriesResponseMock = (overrideResponse: Partial<Extract<PageResponseAdminAuditEntryResponse, object>> = {}): PageResponseAdminAuditEntryResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({actor: {email: faker.string.alpha({length: {min: 10, max: 20}}), id: faker.string.uuid()}, changeType: faker.helpers.arrayElement(['PRODUCT_PRICE','PRODUCT_STATUS','STOCK_ADJUSTMENT','ORDER_STATUS','ORDER_SHIPMENT','RETURN_STATUS','REVIEW_STATUS','ACCOUNT_ROLE','ACCOUNT_STATUS'] as const), id: faker.string.uuid(), newValue: faker.string.alpha({length: {min: 10, max: 20}}), note: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), occurredAt: faker.date.past().toISOString().slice(0, 19) + 'Z', previousValue: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), reason: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), refundReference: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), resource: {id: faker.string.uuid(), label: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), type: faker.helpers.arrayElement(['PRODUCT','ORDER','REVIEW','ACCOUNT'] as const)}})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})


export const getAdminListAuditEntriesMockHandler = (overrideResponse?: PageResponseAdminAuditEntryResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PageResponseAdminAuditEntryResponse> | PageResponseAdminAuditEntryResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/admin/audit-entries', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminListAuditEntriesResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}
export const getAdminAuditMock = () => [
  getAdminListAuditEntriesMockHandler()
]
