import {
  useQuery
} from '@tanstack/react-query';
import type {
  DataTag,
  DefinedInitialDataOptions,
  DefinedUseQueryResult,
  QueryClient,
  QueryFunction,
  QueryKey,
  UndefinedInitialDataOptions,
  UseQueryOptions,
  UseQueryResult
} from '@tanstack/react-query';

import type {
  ListNewsletterSubscriptionsParams,
  NewsletterSummaryResponse,
  PageResponseNewsletterSubscriptionResponse,
  ProblemDetail
} from '../../model';

import { httpClient } from '../../../http-client';
import type { ErrorType } from '../../../http-client';


type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];



const withQueryKey = <T extends object, K>(query: T, queryKey: K): T & { queryKey: K } => {
  const result = { queryKey } as T & { queryKey: K };
  for (const key of Object.keys(query)) {
    // The explicit queryKey always wins, matching the previous
    // `{ ...query, queryKey }` spread where it was set last.
    if (key === 'queryKey') continue;
    Object.defineProperty(result, key, {
      enumerable: true,
      configurable: true,
      get: () => (query as Record<string, unknown>)[key],
    });
  }
  return result;
};

export const getListNewsletterSubscriptionsUrl = (params?: ListNewsletterSubscriptionsParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/admin/newsletter-subscriptions?${stringifiedParams}` : `/api/v1/admin/newsletter-subscriptions`
}

/**
 * Permite filtrar opcionalmente por `status` (`PENDING`, `ACTIVE`, `UNSUBSCRIBED`) y subcadena de correo `q`. Orden descendente por fecha relevante. `size` máximo 100; fuera de rango responde 400.
 * @summary Listar las suscripciones del boletín (US9)
 */
export const listNewsletterSubscriptions = async (params?: ListNewsletterSubscriptionsParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseNewsletterSubscriptionResponse> => {

  return httpClient<PageResponseNewsletterSubscriptionResponse>(getListNewsletterSubscriptionsUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getListNewsletterSubscriptionsQueryKey = (params?: ListNewsletterSubscriptionsParams,) => {
    return [
    `/api/v1/admin/newsletter-subscriptions`, ...(params ? [params] : [])
    ] as const;
    }


export const getListNewsletterSubscriptionsQueryOptions = <TData = Awaited<ReturnType<typeof listNewsletterSubscriptions>>, TError = ErrorType<ProblemDetail>>(params?: ListNewsletterSubscriptionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listNewsletterSubscriptions>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListNewsletterSubscriptionsQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listNewsletterSubscriptions>>> = ({ signal }) => listNewsletterSubscriptions(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listNewsletterSubscriptions>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListNewsletterSubscriptionsQueryResult = NonNullable<Awaited<ReturnType<typeof listNewsletterSubscriptions>>>
export type ListNewsletterSubscriptionsQueryError = ErrorType<ProblemDetail>


/**
 * Permite filtrar opcionalmente por `status` (`PENDING`, `ACTIVE`, `UNSUBSCRIBED`) y subcadena de correo `q`. Orden descendente por fecha relevante. `size` máximo 100; fuera de rango responde 400.
 * @summary Listar las suscripciones del boletín (US9)
 */
export function useListNewsletterSubscriptions<TData = Awaited<ReturnType<typeof listNewsletterSubscriptions>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  ListNewsletterSubscriptionsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listNewsletterSubscriptions>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listNewsletterSubscriptions>>,
          TError,
          Awaited<ReturnType<typeof listNewsletterSubscriptions>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Permite filtrar opcionalmente por `status` (`PENDING`, `ACTIVE`, `UNSUBSCRIBED`) y subcadena de correo `q`. Orden descendente por fecha relevante. `size` máximo 100; fuera de rango responde 400.
 * @summary Listar las suscripciones del boletín (US9)
 */
export function useListNewsletterSubscriptions<TData = Awaited<ReturnType<typeof listNewsletterSubscriptions>>, TError = ErrorType<ProblemDetail>>(
 params?: ListNewsletterSubscriptionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listNewsletterSubscriptions>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listNewsletterSubscriptions>>,
          TError,
          Awaited<ReturnType<typeof listNewsletterSubscriptions>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Permite filtrar opcionalmente por `status` (`PENDING`, `ACTIVE`, `UNSUBSCRIBED`) y subcadena de correo `q`. Orden descendente por fecha relevante. `size` máximo 100; fuera de rango responde 400.
 * @summary Listar las suscripciones del boletín (US9)
 */
export function useListNewsletterSubscriptions<TData = Awaited<ReturnType<typeof listNewsletterSubscriptions>>, TError = ErrorType<ProblemDetail>>(
 params?: ListNewsletterSubscriptionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listNewsletterSubscriptions>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Permite filtrar opcionalmente por `status` (`PENDING`, `ACTIVE`, `UNSUBSCRIBED`) y subcadena de correo `q`. Orden descendente por fecha relevante. `size` máximo 100; fuera de rango responde 400.
 * @summary Listar las suscripciones del boletín (US9)
 */
export function useListNewsletterSubscriptions<TData = Awaited<ReturnType<typeof listNewsletterSubscriptions>>, TError = ErrorType<ProblemDetail>>(
 params?: ListNewsletterSubscriptionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listNewsletterSubscriptions>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListNewsletterSubscriptionsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getExportActiveNewsletterSubscriptionsUrl = () => {




  return `/api/v1/admin/newsletter-subscriptions/export`
}

/**
 * Descarga un archivo CSV UTF-8 con todos los suscriptores activos (`email`, `confirmedAt`, `createdAt`).
 * @summary Exportar suscriptores activos en CSV
 */
export const exportActiveNewsletterSubscriptions = async ( options?: Parameters<typeof httpClient>[1]): Promise<string> => {

  return httpClient<string>(getExportActiveNewsletterSubscriptionsUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getExportActiveNewsletterSubscriptionsQueryKey = () => {
    return [
    `/api/v1/admin/newsletter-subscriptions/export`
    ] as const;
    }


export const getExportActiveNewsletterSubscriptionsQueryOptions = <TData = Awaited<ReturnType<typeof exportActiveNewsletterSubscriptions>>, TError = ErrorType<ProblemDetail>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof exportActiveNewsletterSubscriptions>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getExportActiveNewsletterSubscriptionsQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof exportActiveNewsletterSubscriptions>>> = ({ signal }) => exportActiveNewsletterSubscriptions({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof exportActiveNewsletterSubscriptions>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ExportActiveNewsletterSubscriptionsQueryResult = NonNullable<Awaited<ReturnType<typeof exportActiveNewsletterSubscriptions>>>
export type ExportActiveNewsletterSubscriptionsQueryError = ErrorType<ProblemDetail>


/**
 * Descarga un archivo CSV UTF-8 con todos los suscriptores activos (`email`, `confirmedAt`, `createdAt`).
 * @summary Exportar suscriptores activos en CSV
 */
export function useExportActiveNewsletterSubscriptions<TData = Awaited<ReturnType<typeof exportActiveNewsletterSubscriptions>>, TError = ErrorType<ProblemDetail>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof exportActiveNewsletterSubscriptions>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof exportActiveNewsletterSubscriptions>>,
          TError,
          Awaited<ReturnType<typeof exportActiveNewsletterSubscriptions>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Descarga un archivo CSV UTF-8 con todos los suscriptores activos (`email`, `confirmedAt`, `createdAt`).
 * @summary Exportar suscriptores activos en CSV
 */
export function useExportActiveNewsletterSubscriptions<TData = Awaited<ReturnType<typeof exportActiveNewsletterSubscriptions>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof exportActiveNewsletterSubscriptions>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof exportActiveNewsletterSubscriptions>>,
          TError,
          Awaited<ReturnType<typeof exportActiveNewsletterSubscriptions>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Descarga un archivo CSV UTF-8 con todos los suscriptores activos (`email`, `confirmedAt`, `createdAt`).
 * @summary Exportar suscriptores activos en CSV
 */
export function useExportActiveNewsletterSubscriptions<TData = Awaited<ReturnType<typeof exportActiveNewsletterSubscriptions>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof exportActiveNewsletterSubscriptions>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Descarga un archivo CSV UTF-8 con todos los suscriptores activos (`email`, `confirmedAt`, `createdAt`).
 * @summary Exportar suscriptores activos en CSV
 */
export function useExportActiveNewsletterSubscriptions<TData = Awaited<ReturnType<typeof exportActiveNewsletterSubscriptions>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof exportActiveNewsletterSubscriptions>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getExportActiveNewsletterSubscriptionsQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getGetNewsletterSummaryUrl = () => {




  return `/api/v1/admin/newsletter-subscriptions/summary`
}

/**
 * Devuelve los suscriptores activos totales, las altas confirmadas de los últimos 30 días y las bajas de los últimos 30 días.
 * @summary Resumen de suscripciones al boletín
 */
export const getNewsletterSummary = async ( options?: Parameters<typeof httpClient>[1]): Promise<NewsletterSummaryResponse> => {

  return httpClient<NewsletterSummaryResponse>(getGetNewsletterSummaryUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getGetNewsletterSummaryQueryKey = () => {
    return [
    `/api/v1/admin/newsletter-subscriptions/summary`
    ] as const;
    }


export const getGetNewsletterSummaryQueryOptions = <TData = Awaited<ReturnType<typeof getNewsletterSummary>>, TError = ErrorType<ProblemDetail>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNewsletterSummary>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetNewsletterSummaryQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getNewsletterSummary>>> = ({ signal }) => getNewsletterSummary({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getNewsletterSummary>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetNewsletterSummaryQueryResult = NonNullable<Awaited<ReturnType<typeof getNewsletterSummary>>>
export type GetNewsletterSummaryQueryError = ErrorType<ProblemDetail>


/**
 * Devuelve los suscriptores activos totales, las altas confirmadas de los últimos 30 días y las bajas de los últimos 30 días.
 * @summary Resumen de suscripciones al boletín
 */
export function useGetNewsletterSummary<TData = Awaited<ReturnType<typeof getNewsletterSummary>>, TError = ErrorType<ProblemDetail>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNewsletterSummary>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getNewsletterSummary>>,
          TError,
          Awaited<ReturnType<typeof getNewsletterSummary>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve los suscriptores activos totales, las altas confirmadas de los últimos 30 días y las bajas de los últimos 30 días.
 * @summary Resumen de suscripciones al boletín
 */
export function useGetNewsletterSummary<TData = Awaited<ReturnType<typeof getNewsletterSummary>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNewsletterSummary>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getNewsletterSummary>>,
          TError,
          Awaited<ReturnType<typeof getNewsletterSummary>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve los suscriptores activos totales, las altas confirmadas de los últimos 30 días y las bajas de los últimos 30 días.
 * @summary Resumen de suscripciones al boletín
 */
export function useGetNewsletterSummary<TData = Awaited<ReturnType<typeof getNewsletterSummary>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNewsletterSummary>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve los suscriptores activos totales, las altas confirmadas de los últimos 30 días y las bajas de los últimos 30 días.
 * @summary Resumen de suscripciones al boletín
 */
export function useGetNewsletterSummary<TData = Awaited<ReturnType<typeof getNewsletterSummary>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNewsletterSummary>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetNewsletterSummaryQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






