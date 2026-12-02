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
  PageResponseStockLevelItemResponse,
  PageResponseStockMovementResponse,
  StockAdjustmentRequest,
  StockAdjustmentResponse,
  StockResponse
} from '../../model';


export const getGetStockResponseMock = (overrideResponse: Partial<Extract<StockResponse, object>> = {}): StockResponse => ({lowStock: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), quantity: faker.helpers.arrayElement([faker.number.int(), undefined]), updatedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), version: faker.helpers.arrayElement([faker.number.int(), undefined]), ...overrideResponse})

export const getListStockMovementsResponseMock = (overrideResponse: Partial<Extract<PageResponseStockMovementResponse, object>> = {}): PageResponseStockMovementResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({adminEmail: faker.helpers.arrayElement([faker.internet.email(), null]), adminId: faker.helpers.arrayElement([faker.string.uuid(), null]), createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), delta: faker.helpers.arrayElement([faker.number.int(), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), note: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), orderId: faker.helpers.arrayElement([faker.string.uuid(), null]), quantityAfter: faker.helpers.arrayElement([faker.number.int(), undefined]), reason: faker.helpers.arrayElement([faker.helpers.arrayElement(['RESTOCK','CORRECTION','LOSS','ORDER','RELEASE','RETURN'] as const), undefined])})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})

export const getCreateStockMovementResponseMock = (overrideResponse: Partial<Extract<StockAdjustmentResponse, object>> = {}): StockAdjustmentResponse => ({movement: faker.helpers.arrayElement([{adminEmail: faker.helpers.arrayElement([faker.internet.email(), null]), adminId: faker.helpers.arrayElement([faker.string.uuid(), null]), createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), delta: faker.helpers.arrayElement([faker.number.int(), undefined]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), note: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), orderId: faker.helpers.arrayElement([faker.string.uuid(), null]), quantityAfter: faker.helpers.arrayElement([faker.number.int(), undefined]), reason: faker.helpers.arrayElement([faker.helpers.arrayElement(['RESTOCK','CORRECTION','LOSS','ORDER','RELEASE','RETURN'] as const), undefined])}, undefined]), stock: faker.helpers.arrayElement([{lowStock: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), quantity: faker.helpers.arrayElement([faker.number.int(), undefined]), updatedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), version: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})

export const getListStockLevelsResponseMock = (overrideResponse: Partial<Extract<PageResponseStockLevelItemResponse, object>> = {}): PageResponseStockLevelItemResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({coverUrl: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), lastMovementAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), lowStock: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined]), quantity: faker.helpers.arrayElement([faker.number.int(), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['DRAFT','PUBLISHED','UNPUBLISHED'] as const), undefined]), title: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), undefined]), version: faker.helpers.arrayElement([faker.number.int(), undefined])})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})


export const getGetStockMockHandler = (overrideResponse?: StockResponse | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<StockResponse> | StockResponse), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/admin/products/:id/stock', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetStockResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getListStockMovementsMockHandler = (overrideResponse?: PageResponseStockMovementResponse | ((info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => Promise<PageResponseStockMovementResponse> | PageResponseStockMovementResponse), options?: RequestHandlerOptions) => {
  return http.get<{ id: string }>('*/api/v1/admin/products/:id/stock-movements', async (info: Parameters<HttpResponseResolver<{ id: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListStockMovementsResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getCreateStockMovementMockHandler = (overrideResponse?: StockAdjustmentResponse | ((info: Parameters<HttpResponseResolver<{ id: string }, StockAdjustmentRequest>>[0]) => Promise<StockAdjustmentResponse> | StockAdjustmentResponse), options?: RequestHandlerOptions) => {
  return http.post<{ id: string }, StockAdjustmentRequest>('*/api/v1/admin/products/:id/stock-movements', async (info: Parameters<HttpResponseResolver<{ id: string }, StockAdjustmentRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getCreateStockMovementResponseMock(),
      { status: 201, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getListStockLevelsMockHandler = (overrideResponse?: PageResponseStockLevelItemResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PageResponseStockLevelItemResponse> | PageResponseStockLevelItemResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/admin/stock-levels', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListStockLevelsResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}
export const getAdminStockMock = () => [
  getGetStockMockHandler(),
  getListStockMovementsMockHandler(),
  getCreateStockMovementMockHandler(),
  getListStockLevelsMockHandler()
]
