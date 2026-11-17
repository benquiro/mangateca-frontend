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
  NewsletterTokenRequest,
  SubscribeRequest
} from '../../model';



export const getConfirmNewsletterSubscriptionMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver<PathParams, NewsletterTokenRequest>>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.post<PathParams, NewsletterTokenRequest>('*/api/v1/newsletter-subscription-confirmations', async (info: Parameters<HttpResponseResolver<PathParams, NewsletterTokenRequest>>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 204
      })
  }, options)
}

export const getSubscribeNewsletterMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver<PathParams, SubscribeRequest>>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.post<PathParams, SubscribeRequest>('*/api/v1/newsletter-subscriptions', async (info: Parameters<HttpResponseResolver<PathParams, SubscribeRequest>>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 202
      })
  }, options)
}

export const getUnsubscribeNewsletterMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver<PathParams, NewsletterTokenRequest>>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.post<PathParams, NewsletterTokenRequest>('*/api/v1/newsletter-unsubscriptions', async (info: Parameters<HttpResponseResolver<PathParams, NewsletterTokenRequest>>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 204
      })
  }, options)
}
export const getNewsletterMock = () => [
  getConfirmNewsletterSubscriptionMockHandler(),
  getSubscribeNewsletterMockHandler(),
  getUnsubscribeNewsletterMockHandler()
]
