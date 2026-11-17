import {
  useMutation
} from '@tanstack/react-query';
import type {
  MutationFunction,
  QueryClient,
  UseMutationOptions,
  UseMutationResult
} from '@tanstack/react-query';

import type {
  NewsletterTokenRequest,
  ProblemDetail,
  SubscribeRequest
} from '../../model';

import { httpClient } from '../../../http-client';
import type { ErrorType } from '../../../http-client';


type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];


const getHeaders = (...sources: (RequestInit['headers'] | Record<string, string | undefined>)[]) => {
  const seen = new Set<string>();
  const layers: [string, string | readonly string[]][][] = [];
  for (const source of sources.reverse()) {
    if (!source) continue;
    const entries = source instanceof Headers
      ? source.entries()
      : Symbol.iterator in source
        ? Array.from(source as Iterable<Iterable<string>>, (entry) => Array.from(entry) as [string, string])
        : Object.entries<string | readonly string[] | undefined>(source);
    const layer: [string, string | readonly string[]][] = [];
    for (const [name, value] of entries) {
      if (value !== undefined && !seen.has(name.toLowerCase())) layer.push([name, value]);
    }
    for (const [name] of layer) seen.add(name.toLowerCase());
    layers.push(layer);
  }
  return Object.fromEntries(layers.reverse().flat()) as Extract<RequestInit['headers'], Record<string, unknown>>;
};


export const getConfirmNewsletterSubscriptionUrl = () => {




  return `/api/v1/newsletter-subscription-confirmations`
}

/**
 * Confirma con la credencial del enlace del correo. Una credencial inexistente, ya usada o vencida (más de 7 días) responde el mismo 404 `newsletter-link-invalid`; una pendiente vencida se borra.
 * @summary Confirmar la suscripción al boletín (US9)
 */
export const confirmNewsletterSubscription = async (newsletterTokenRequest: NewsletterTokenRequest, options?: Parameters<typeof httpClient>[1]): Promise<void> => {

  return httpClient<void>(getConfirmNewsletterSubscriptionUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(newsletterTokenRequest)
  }
);}





export const getConfirmNewsletterSubscriptionMutationKey = () => ['confirmNewsletterSubscription'] as const;

export const getConfirmNewsletterSubscriptionMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof confirmNewsletterSubscription>>, TError,ConfirmNewsletterSubscriptionMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof confirmNewsletterSubscription>>, TError,ConfirmNewsletterSubscriptionMutationVariables, TContext> => {

const mutationKey = getConfirmNewsletterSubscriptionMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof confirmNewsletterSubscription>>, ConfirmNewsletterSubscriptionMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  confirmNewsletterSubscription(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type ConfirmNewsletterSubscriptionMutationResult = NonNullable<Awaited<ReturnType<typeof confirmNewsletterSubscription>>>
    export type ConfirmNewsletterSubscriptionMutationBody = NewsletterTokenRequest
    export type ConfirmNewsletterSubscriptionMutationError = ErrorType<ProblemDetail>
    export type ConfirmNewsletterSubscriptionMutationVariables = {data: NewsletterTokenRequest}

    /**
 * Confirma con la credencial del enlace del correo. Una credencial inexistente, ya usada o vencida (más de 7 días) responde el mismo 404 `newsletter-link-invalid`; una pendiente vencida se borra.
 * @summary Confirmar la suscripción al boletín (US9)
 */
export const useConfirmNewsletterSubscription = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof confirmNewsletterSubscription>>, TError,ConfirmNewsletterSubscriptionMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof confirmNewsletterSubscription>>,
        TError,
        ConfirmNewsletterSubscriptionMutationVariables,
        TContext
      > => {
      return useMutation(getConfirmNewsletterSubscriptionMutationOptions(options), queryClient);
    }
    export const getSubscribeNewsletterUrl = () => {




  return `/api/v1/newsletter-subscriptions`
}

/**
 * Responde siempre 202 sin cuerpo, sea el correo nuevo, pendiente o ya confirmado. Un correo nuevo o pendiente recibe un correo con el enlace de confirmación (válido 7 días) y el de baja; un reenvío invalida los enlaces anteriores. Máximo 3 correos por dirección y día (el resto se descarta en silencio). Límite: 5 peticiones por hora desde la misma IP, compartido con la confirmación y la baja.
 * @summary Suscribirse al boletín (US9)
 */
export const subscribeNewsletter = async (subscribeRequest: SubscribeRequest, options?: Parameters<typeof httpClient>[1]): Promise<void> => {

  return httpClient<void>(getSubscribeNewsletterUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(subscribeRequest)
  }
);}





export const getSubscribeNewsletterMutationKey = () => ['subscribeNewsletter'] as const;

export const getSubscribeNewsletterMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof subscribeNewsletter>>, TError,SubscribeNewsletterMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof subscribeNewsletter>>, TError,SubscribeNewsletterMutationVariables, TContext> => {

const mutationKey = getSubscribeNewsletterMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof subscribeNewsletter>>, SubscribeNewsletterMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  subscribeNewsletter(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type SubscribeNewsletterMutationResult = NonNullable<Awaited<ReturnType<typeof subscribeNewsletter>>>
    export type SubscribeNewsletterMutationBody = SubscribeRequest
    export type SubscribeNewsletterMutationError = ErrorType<ProblemDetail>
    export type SubscribeNewsletterMutationVariables = {data: SubscribeRequest}

    /**
 * Responde siempre 202 sin cuerpo, sea el correo nuevo, pendiente o ya confirmado. Un correo nuevo o pendiente recibe un correo con el enlace de confirmación (válido 7 días) y el de baja; un reenvío invalida los enlaces anteriores. Máximo 3 correos por dirección y día (el resto se descarta en silencio). Límite: 5 peticiones por hora desde la misma IP, compartido con la confirmación y la baja.
 * @summary Suscribirse al boletín (US9)
 */
export const useSubscribeNewsletter = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof subscribeNewsletter>>, TError,SubscribeNewsletterMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof subscribeNewsletter>>,
        TError,
        SubscribeNewsletterMutationVariables,
        TContext
      > => {
      return useMutation(getSubscribeNewsletterMutationOptions(options), queryClient);
    }
    export const getUnsubscribeNewsletterUrl = () => {




  return `/api/v1/newsletter-unsubscriptions`
}

/**
 * Responde siempre 204, coincida o no la credencial. Si coincide, la suscripción pasa a `UNSUBSCRIBED` y se borran el correo y las credenciales; repetir la baja no cambia nada.
 * @summary Darse de baja del boletín (US9)
 */
export const unsubscribeNewsletter = async (newsletterTokenRequest: NewsletterTokenRequest, options?: Parameters<typeof httpClient>[1]): Promise<void> => {

  return httpClient<void>(getUnsubscribeNewsletterUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(newsletterTokenRequest)
  }
);}





export const getUnsubscribeNewsletterMutationKey = () => ['unsubscribeNewsletter'] as const;

export const getUnsubscribeNewsletterMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof unsubscribeNewsletter>>, TError,UnsubscribeNewsletterMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof unsubscribeNewsletter>>, TError,UnsubscribeNewsletterMutationVariables, TContext> => {

const mutationKey = getUnsubscribeNewsletterMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof unsubscribeNewsletter>>, UnsubscribeNewsletterMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  unsubscribeNewsletter(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type UnsubscribeNewsletterMutationResult = NonNullable<Awaited<ReturnType<typeof unsubscribeNewsletter>>>
    export type UnsubscribeNewsletterMutationBody = NewsletterTokenRequest
    export type UnsubscribeNewsletterMutationError = ErrorType<ProblemDetail>
    export type UnsubscribeNewsletterMutationVariables = {data: NewsletterTokenRequest}

    /**
 * Responde siempre 204, coincida o no la credencial. Si coincide, la suscripción pasa a `UNSUBSCRIBED` y se borran el correo y las credenciales; repetir la baja no cambia nada.
 * @summary Darse de baja del boletín (US9)
 */
export const useUnsubscribeNewsletter = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof unsubscribeNewsletter>>, TError,UnsubscribeNewsletterMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof unsubscribeNewsletter>>,
        TError,
        UnsubscribeNewsletterMutationVariables,
        TContext
      > => {
      return useMutation(getUnsubscribeNewsletterMutationOptions(options), queryClient);
    }
