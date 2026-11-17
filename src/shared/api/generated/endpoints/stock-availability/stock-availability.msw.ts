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
  StockAvailabilityResponse
} from '../../model';


export const getListStockAvailabilitiesResponseMock = (): StockAvailabilityResponse[] => (Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({available: faker.helpers.arrayElement([faker.datatype.boolean(), undefined]), productId: faker.helpers.arrayElement([faker.string.uuid(), undefined])})))


export const getListStockAvailabilitiesMockHandler = (overrideResponse?: StockAvailabilityResponse[] | ((info: Parameters<HttpResponseResolver>[0]) => Promise<StockAvailabilityResponse[]> | StockAvailabilityResponse[]), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/stock-availabilities', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListStockAvailabilitiesResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}
export const getStockAvailabilityMock = () => [
  getListStockAvailabilitiesMockHandler()
]
