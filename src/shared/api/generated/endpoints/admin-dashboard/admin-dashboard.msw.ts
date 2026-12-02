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
  BestSellersReportResponse,
  LowStockReportResponse,
  PendingOrdersReportResponse,
  SalesReportResponse
} from '../../model';


export const getAdminGetBestSellersReportResponseMock = (overrideResponse: Partial<Extract<BestSellersReportResponse, object>> = {}): BestSellersReportResponse => ({from: faker.date.past().toISOString().slice(0, 10), items: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({amount: faker.number.int(), coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), productId: faker.string.uuid(), title: faker.string.alpha({length: {min: 10, max: 20}}), units: faker.number.int()})), to: faker.date.past().toISOString().slice(0, 10), ...overrideResponse})

export const getAdminGetLowStockReportResponseMock = (overrideResponse: Partial<Extract<LowStockReportResponse, object>> = {}): LowStockReportResponse => ({lowStockCount: faker.number.int(), outOfStockCount: faker.number.int(), products: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({coverUrl: faker.string.alpha({length: {min: 10, max: 20}}), lastMovementAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), productId: faker.string.uuid(), quantity: faker.number.int(), title: faker.string.alpha({length: {min: 10, max: 20}})})), threshold: faker.number.int(), totalUnits: faker.number.int(), ...overrideResponse})

export const getAdminGetPendingOrdersReportResponseMock = (overrideResponse: Partial<Extract<PendingOrdersReportResponse, object>> = {}): PendingOrdersReportResponse => ({orders: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({id: faker.string.uuid(), status: faker.helpers.arrayElement(['PENDING_PAYMENT','PAID'] as const), total: faker.number.int(), totalQuantity: faker.number.int(), waitingSince: faker.date.past().toISOString().slice(0, 19) + 'Z'})), paidCount: faker.number.int(), pendingPaymentCount: faker.number.int(), totalCount: faker.number.int(), ...overrideResponse})

export const getAdminGetSalesReportResponseMock = (overrideResponse: Partial<Extract<SalesReportResponse, object>> = {}): SalesReportResponse => ({from: faker.date.past().toISOString().slice(0, 10), groupBy: faker.helpers.arrayElement(['DAY','WEEK','MONTH'] as const), intervals: Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({amount: faker.number.int(), end: faker.date.past().toISOString().slice(0, 10), orders: faker.number.int(), start: faker.date.past().toISOString().slice(0, 10), units: faker.number.int()})), to: faker.date.past().toISOString().slice(0, 10), totals: {amount: faker.number.int(), averageTicket: faker.number.int(), orders: faker.number.int(), units: faker.number.int()}, ...overrideResponse})


export const getAdminGetBestSellersReportMockHandler = (overrideResponse?: BestSellersReportResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<BestSellersReportResponse> | BestSellersReportResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/admin/reports/best-sellers', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminGetBestSellersReportResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminGetLowStockReportMockHandler = (overrideResponse?: LowStockReportResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<LowStockReportResponse> | LowStockReportResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/admin/reports/low-stock-products', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminGetLowStockReportResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminGetPendingOrdersReportMockHandler = (overrideResponse?: PendingOrdersReportResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PendingOrdersReportResponse> | PendingOrdersReportResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/admin/reports/pending-orders', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminGetPendingOrdersReportResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminGetSalesReportMockHandler = (overrideResponse?: SalesReportResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<SalesReportResponse> | SalesReportResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/admin/reports/sales', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminGetSalesReportResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}
export const getAdminDashboardMock = () => [
  getAdminGetBestSellersReportMockHandler(),
  getAdminGetLowStockReportMockHandler(),
  getAdminGetPendingOrdersReportMockHandler(),
  getAdminGetSalesReportMockHandler()
]
