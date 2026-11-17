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
  NewsletterSummaryResponse,
  PageResponseNewsletterSubscriptionResponse
} from '../../model';


export const getListNewsletterSubscriptionsResponseMock = (overrideResponse: Partial<Extract<PageResponseNewsletterSubscriptionResponse, object>> = {}): PageResponseNewsletterSubscriptionResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({confirmedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null]), createdAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', undefined]), email: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), id: faker.helpers.arrayElement([faker.string.uuid(), undefined]), status: faker.helpers.arrayElement([faker.helpers.arrayElement(['PENDING','ACTIVE','UNSUBSCRIBED'] as const), undefined]), unsubscribedAt: faker.helpers.arrayElement([faker.date.past().toISOString().slice(0, 19) + 'Z', null])})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})

export const getExportActiveNewsletterSubscriptionsResponseMock = (): string => (faker.word.sample())

export const getGetNewsletterSummaryResponseMock = (overrideResponse: Partial<Extract<NewsletterSummaryResponse, object>> = {}): NewsletterSummaryResponse => ({activeCount: faker.number.int(), signupsLast30Days: faker.number.int(), unsubscribesLast30Days: faker.number.int(), ...overrideResponse})


export const getListNewsletterSubscriptionsMockHandler = (overrideResponse?: PageResponseNewsletterSubscriptionResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PageResponseNewsletterSubscriptionResponse> | PageResponseNewsletterSubscriptionResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/admin/newsletter-subscriptions', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getListNewsletterSubscriptionsResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getExportActiveNewsletterSubscriptionsMockHandler = (overrideResponse?: string | ((info: Parameters<HttpResponseResolver>[0]) => Promise<string> | string), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/admin/newsletter-subscriptions/export', async (info: Parameters<HttpResponseResolver>[0]) => {

  const resolvedBody = overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getExportActiveNewsletterSubscriptionsResponseMock();
    const textBody = typeof resolvedBody === 'string' ? resolvedBody : JSON.stringify(resolvedBody ?? null);
    return HttpResponse.text(textBody,
      { status: 200, headers: { 'Content-Type': 'text/csv' }
      })
  }, options)
}

export const getGetNewsletterSummaryMockHandler = (overrideResponse?: NewsletterSummaryResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<NewsletterSummaryResponse> | NewsletterSummaryResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/admin/newsletter-subscriptions/summary', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetNewsletterSummaryResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}
export const getAdminNewsletterMock = () => [
  getListNewsletterSubscriptionsMockHandler(),
  getExportActiveNewsletterSubscriptionsMockHandler(),
  getGetNewsletterSummaryMockHandler()
]
