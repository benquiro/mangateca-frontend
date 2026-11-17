import {
  useMutation,
  useQuery
} from '@tanstack/react-query';
import type {
  DataTag,
  DefinedInitialDataOptions,
  DefinedUseQueryResult,
  MutationFunction,
  QueryClient,
  QueryFunction,
  QueryKey,
  UndefinedInitialDataOptions,
  UseMutationOptions,
  UseMutationResult,
  UseQueryOptions,
  UseQueryResult
} from '@tanstack/react-query';

import type {
  ListRestockAlertsParams,
  PageResponseRestockAlertResponse,
  ProblemDetail,
  ReadStatusRequest,
  RestockEmailPreferenceDto,
  RestockEmailPreferenceResponse,
  UnreadCountResponse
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

export const getListRestockAlertsUrl = (params?: ListRestockAlertsParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/users/me/restock-alerts?${stringifiedParams}` : `/api/v1/users/me/restock-alerts`
}

/**
 * Lista, paginados y del más reciente al más antiguo (empate por id descendente), los avisos de vuelta de stock del cliente autenticado (rol CUSTOMER), leídos y sin leer. Cada aviso trae el título, la portada y la disponibilidad actuales del producto, aunque haya sido despublicado, y el indicador `read`. No modifica datos.
 * @summary Mis avisos de vuelta de stock (US4)
 */
export const listRestockAlerts = async (params?: ListRestockAlertsParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseRestockAlertResponse> => {

  return httpClient<PageResponseRestockAlertResponse>(getListRestockAlertsUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getListRestockAlertsQueryKey = (params?: ListRestockAlertsParams,) => {
    return [
    `/api/v1/users/me/restock-alerts`, ...(params ? [params] : [])
    ] as const;
    }


export const getListRestockAlertsQueryOptions = <TData = Awaited<ReturnType<typeof listRestockAlerts>>, TError = ErrorType<ProblemDetail>>(params?: ListRestockAlertsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listRestockAlerts>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListRestockAlertsQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listRestockAlerts>>> = ({ signal }) => listRestockAlerts(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listRestockAlerts>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListRestockAlertsQueryResult = NonNullable<Awaited<ReturnType<typeof listRestockAlerts>>>
export type ListRestockAlertsQueryError = ErrorType<ProblemDetail>


/**
 * Lista, paginados y del más reciente al más antiguo (empate por id descendente), los avisos de vuelta de stock del cliente autenticado (rol CUSTOMER), leídos y sin leer. Cada aviso trae el título, la portada y la disponibilidad actuales del producto, aunque haya sido despublicado, y el indicador `read`. No modifica datos.
 * @summary Mis avisos de vuelta de stock (US4)
 */
export function useListRestockAlerts<TData = Awaited<ReturnType<typeof listRestockAlerts>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  ListRestockAlertsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listRestockAlerts>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listRestockAlerts>>,
          TError,
          Awaited<ReturnType<typeof listRestockAlerts>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Lista, paginados y del más reciente al más antiguo (empate por id descendente), los avisos de vuelta de stock del cliente autenticado (rol CUSTOMER), leídos y sin leer. Cada aviso trae el título, la portada y la disponibilidad actuales del producto, aunque haya sido despublicado, y el indicador `read`. No modifica datos.
 * @summary Mis avisos de vuelta de stock (US4)
 */
export function useListRestockAlerts<TData = Awaited<ReturnType<typeof listRestockAlerts>>, TError = ErrorType<ProblemDetail>>(
 params?: ListRestockAlertsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listRestockAlerts>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listRestockAlerts>>,
          TError,
          Awaited<ReturnType<typeof listRestockAlerts>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Lista, paginados y del más reciente al más antiguo (empate por id descendente), los avisos de vuelta de stock del cliente autenticado (rol CUSTOMER), leídos y sin leer. Cada aviso trae el título, la portada y la disponibilidad actuales del producto, aunque haya sido despublicado, y el indicador `read`. No modifica datos.
 * @summary Mis avisos de vuelta de stock (US4)
 */
export function useListRestockAlerts<TData = Awaited<ReturnType<typeof listRestockAlerts>>, TError = ErrorType<ProblemDetail>>(
 params?: ListRestockAlertsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listRestockAlerts>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Lista, paginados y del más reciente al más antiguo (empate por id descendente), los avisos de vuelta de stock del cliente autenticado (rol CUSTOMER), leídos y sin leer. Cada aviso trae el título, la portada y la disponibilidad actuales del producto, aunque haya sido despublicado, y el indicador `read`. No modifica datos.
 * @summary Mis avisos de vuelta de stock (US4)
 */
export function useListRestockAlerts<TData = Awaited<ReturnType<typeof listRestockAlerts>>, TError = ErrorType<ProblemDetail>>(
 params?: ListRestockAlertsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listRestockAlerts>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListRestockAlertsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getMarkAllRestockAlertsReadUrl = () => {




  return `/api/v1/users/me/restock-alerts/read-status`
}

/**
 * Marca como leídos todos los avisos del cliente autenticado (rol CUSTOMER) en una sola operación; el cuerpo debe ser `{"read": true}`, porque marcar como no leído no está permitido. Es idempotente: si no hay avisos sin leer, responde 204 sin cambios. No afecta a los avisos de otros clientes.
 * @summary Marcar todos mis avisos como leídos (US4)
 */
export const markAllRestockAlertsRead = async (readStatusRequest: ReadStatusRequest, options?: Parameters<typeof httpClient>[1]): Promise<void> => {

  return httpClient<void>(getMarkAllRestockAlertsReadUrl(),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(readStatusRequest)
  }
);}





export const getMarkAllRestockAlertsReadMutationKey = () => ['markAllRestockAlertsRead'] as const;

export const getMarkAllRestockAlertsReadMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof markAllRestockAlertsRead>>, TError,MarkAllRestockAlertsReadMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof markAllRestockAlertsRead>>, TError,MarkAllRestockAlertsReadMutationVariables, TContext> => {

const mutationKey = getMarkAllRestockAlertsReadMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof markAllRestockAlertsRead>>, MarkAllRestockAlertsReadMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  markAllRestockAlertsRead(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type MarkAllRestockAlertsReadMutationResult = NonNullable<Awaited<ReturnType<typeof markAllRestockAlertsRead>>>
    export type MarkAllRestockAlertsReadMutationBody = ReadStatusRequest
    export type MarkAllRestockAlertsReadMutationError = ErrorType<ProblemDetail>
    export type MarkAllRestockAlertsReadMutationVariables = {data: ReadStatusRequest}

    /**
 * Marca como leídos todos los avisos del cliente autenticado (rol CUSTOMER) en una sola operación; el cuerpo debe ser `{"read": true}`, porque marcar como no leído no está permitido. Es idempotente: si no hay avisos sin leer, responde 204 sin cambios. No afecta a los avisos de otros clientes.
 * @summary Marcar todos mis avisos como leídos (US4)
 */
export const useMarkAllRestockAlertsRead = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof markAllRestockAlertsRead>>, TError,MarkAllRestockAlertsReadMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof markAllRestockAlertsRead>>,
        TError,
        MarkAllRestockAlertsReadMutationVariables,
        TContext
      > => {
      return useMutation(getMarkAllRestockAlertsReadMutationOptions(options), queryClient);
    }
    export const getCountUnreadRestockAlertsUrl = () => {




  return `/api/v1/users/me/restock-alerts/unread-count`
}

/**
 * Devuelve cuántos avisos de vuelta de stock del cliente autenticado (rol CUSTOMER) siguen sin leer; es 0 si no tiene ninguno. Pensado para mostrar un indicador numérico sin descargar la lista. No modifica datos.
 * @summary Recuento de mis avisos sin leer (US4)
 */
export const countUnreadRestockAlerts = async ( options?: Parameters<typeof httpClient>[1]): Promise<UnreadCountResponse> => {

  return httpClient<UnreadCountResponse>(getCountUnreadRestockAlertsUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getCountUnreadRestockAlertsQueryKey = () => {
    return [
    `/api/v1/users/me/restock-alerts/unread-count`
    ] as const;
    }


export const getCountUnreadRestockAlertsQueryOptions = <TData = Awaited<ReturnType<typeof countUnreadRestockAlerts>>, TError = ErrorType<ProblemDetail>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof countUnreadRestockAlerts>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getCountUnreadRestockAlertsQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof countUnreadRestockAlerts>>> = ({ signal }) => countUnreadRestockAlerts({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof countUnreadRestockAlerts>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type CountUnreadRestockAlertsQueryResult = NonNullable<Awaited<ReturnType<typeof countUnreadRestockAlerts>>>
export type CountUnreadRestockAlertsQueryError = ErrorType<ProblemDetail>


/**
 * Devuelve cuántos avisos de vuelta de stock del cliente autenticado (rol CUSTOMER) siguen sin leer; es 0 si no tiene ninguno. Pensado para mostrar un indicador numérico sin descargar la lista. No modifica datos.
 * @summary Recuento de mis avisos sin leer (US4)
 */
export function useCountUnreadRestockAlerts<TData = Awaited<ReturnType<typeof countUnreadRestockAlerts>>, TError = ErrorType<ProblemDetail>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof countUnreadRestockAlerts>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof countUnreadRestockAlerts>>,
          TError,
          Awaited<ReturnType<typeof countUnreadRestockAlerts>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve cuántos avisos de vuelta de stock del cliente autenticado (rol CUSTOMER) siguen sin leer; es 0 si no tiene ninguno. Pensado para mostrar un indicador numérico sin descargar la lista. No modifica datos.
 * @summary Recuento de mis avisos sin leer (US4)
 */
export function useCountUnreadRestockAlerts<TData = Awaited<ReturnType<typeof countUnreadRestockAlerts>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof countUnreadRestockAlerts>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof countUnreadRestockAlerts>>,
          TError,
          Awaited<ReturnType<typeof countUnreadRestockAlerts>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve cuántos avisos de vuelta de stock del cliente autenticado (rol CUSTOMER) siguen sin leer; es 0 si no tiene ninguno. Pensado para mostrar un indicador numérico sin descargar la lista. No modifica datos.
 * @summary Recuento de mis avisos sin leer (US4)
 */
export function useCountUnreadRestockAlerts<TData = Awaited<ReturnType<typeof countUnreadRestockAlerts>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof countUnreadRestockAlerts>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve cuántos avisos de vuelta de stock del cliente autenticado (rol CUSTOMER) siguen sin leer; es 0 si no tiene ninguno. Pensado para mostrar un indicador numérico sin descargar la lista. No modifica datos.
 * @summary Recuento de mis avisos sin leer (US4)
 */
export function useCountUnreadRestockAlerts<TData = Awaited<ReturnType<typeof countUnreadRestockAlerts>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof countUnreadRestockAlerts>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getCountUnreadRestockAlertsQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getMarkRestockAlertReadUrl = (alertId: string,) => {




  return `/api/v1/users/me/restock-alerts/${alertId}/read-status`
}

/**
 * Marca como leído un aviso del cliente autenticado (rol CUSTOMER); el cuerpo debe ser `{"read": true}`, porque marcar como no leído no está permitido. Es idempotente: si el aviso ya estaba leído, responde 204 sin cambios. Si el aviso no existe o es de otro cliente, responde 404 sin distinguir ambos casos.
 * @summary Marcar un aviso propio como leído (US4)
 */
export const markRestockAlertRead = async (alertId: string,
    readStatusRequest: ReadStatusRequest, options?: Parameters<typeof httpClient>[1]): Promise<void> => {

  return httpClient<void>(getMarkRestockAlertReadUrl(alertId),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(readStatusRequest)
  }
);}





export const getMarkRestockAlertReadMutationKey = () => ['markRestockAlertRead'] as const;

export const getMarkRestockAlertReadMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof markRestockAlertRead>>, TError,MarkRestockAlertReadMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof markRestockAlertRead>>, TError,MarkRestockAlertReadMutationVariables, TContext> => {

const mutationKey = getMarkRestockAlertReadMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof markRestockAlertRead>>, MarkRestockAlertReadMutationVariables> = (props) => {
          const {alertId,data} = props ?? {};

          return  markRestockAlertRead(alertId,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type MarkRestockAlertReadMutationResult = NonNullable<Awaited<ReturnType<typeof markRestockAlertRead>>>
    export type MarkRestockAlertReadMutationBody = ReadStatusRequest
    export type MarkRestockAlertReadMutationError = ErrorType<ProblemDetail>
    export type MarkRestockAlertReadMutationVariables = {alertId: string;data: ReadStatusRequest}

    /**
 * Marca como leído un aviso del cliente autenticado (rol CUSTOMER); el cuerpo debe ser `{"read": true}`, porque marcar como no leído no está permitido. Es idempotente: si el aviso ya estaba leído, responde 204 sin cambios. Si el aviso no existe o es de otro cliente, responde 404 sin distinguir ambos casos.
 * @summary Marcar un aviso propio como leído (US4)
 */
export const useMarkRestockAlertRead = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof markRestockAlertRead>>, TError,MarkRestockAlertReadMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof markRestockAlertRead>>,
        TError,
        MarkRestockAlertReadMutationVariables,
        TContext
      > => {
      return useMutation(getMarkRestockAlertReadMutationOptions(options), queryClient);
    }
    export const getGetRestockEmailPreferenceUrl = () => {




  return `/api/v1/users/me/restock-email-preference`
}

/**
 * Devuelve si el cliente autenticado (rol CUSTOMER) recibe un correo cuando un producto agotado de su lista de deseos vuelve a tener stock. Sin preferencia guardada es `true`. No modifica datos.
 * @summary Mi preferencia del correo de reposición
 */
export const getRestockEmailPreference = async ( options?: Parameters<typeof httpClient>[1]): Promise<RestockEmailPreferenceResponse> => {

  return httpClient<RestockEmailPreferenceResponse>(getGetRestockEmailPreferenceUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getGetRestockEmailPreferenceQueryKey = () => {
    return [
    `/api/v1/users/me/restock-email-preference`
    ] as const;
    }


export const getGetRestockEmailPreferenceQueryOptions = <TData = Awaited<ReturnType<typeof getRestockEmailPreference>>, TError = ErrorType<ProblemDetail>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRestockEmailPreference>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetRestockEmailPreferenceQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getRestockEmailPreference>>> = ({ signal }) => getRestockEmailPreference({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getRestockEmailPreference>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetRestockEmailPreferenceQueryResult = NonNullable<Awaited<ReturnType<typeof getRestockEmailPreference>>>
export type GetRestockEmailPreferenceQueryError = ErrorType<ProblemDetail>


/**
 * Devuelve si el cliente autenticado (rol CUSTOMER) recibe un correo cuando un producto agotado de su lista de deseos vuelve a tener stock. Sin preferencia guardada es `true`. No modifica datos.
 * @summary Mi preferencia del correo de reposición
 */
export function useGetRestockEmailPreference<TData = Awaited<ReturnType<typeof getRestockEmailPreference>>, TError = ErrorType<ProblemDetail>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRestockEmailPreference>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getRestockEmailPreference>>,
          TError,
          Awaited<ReturnType<typeof getRestockEmailPreference>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve si el cliente autenticado (rol CUSTOMER) recibe un correo cuando un producto agotado de su lista de deseos vuelve a tener stock. Sin preferencia guardada es `true`. No modifica datos.
 * @summary Mi preferencia del correo de reposición
 */
export function useGetRestockEmailPreference<TData = Awaited<ReturnType<typeof getRestockEmailPreference>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRestockEmailPreference>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getRestockEmailPreference>>,
          TError,
          Awaited<ReturnType<typeof getRestockEmailPreference>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve si el cliente autenticado (rol CUSTOMER) recibe un correo cuando un producto agotado de su lista de deseos vuelve a tener stock. Sin preferencia guardada es `true`. No modifica datos.
 * @summary Mi preferencia del correo de reposición
 */
export function useGetRestockEmailPreference<TData = Awaited<ReturnType<typeof getRestockEmailPreference>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRestockEmailPreference>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve si el cliente autenticado (rol CUSTOMER) recibe un correo cuando un producto agotado de su lista de deseos vuelve a tener stock. Sin preferencia guardada es `true`. No modifica datos.
 * @summary Mi preferencia del correo de reposición
 */
export function useGetRestockEmailPreference<TData = Awaited<ReturnType<typeof getRestockEmailPreference>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRestockEmailPreference>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetRestockEmailPreferenceQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getUpdateRestockEmailPreferenceUrl = () => {




  return `/api/v1/users/me/restock-email-preference`
}

/**
 * Activa o desactiva el correo de reposición del cliente autenticado (rol CUSTOMER). Es idempotente: repetir el valor actual responde 200 sin cambios. Desactivarlo no impide los avisos dentro de la tienda y reactivarlo no envía los avisos anteriores.
 * @summary Cambiar mi preferencia del correo de reposición
 */
export const updateRestockEmailPreference = async (restockEmailPreferenceDto: RestockEmailPreferenceDto, options?: Parameters<typeof httpClient>[1]): Promise<RestockEmailPreferenceResponse> => {

  return httpClient<RestockEmailPreferenceResponse>(getUpdateRestockEmailPreferenceUrl(),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(restockEmailPreferenceDto)
  }
);}





export const getUpdateRestockEmailPreferenceMutationKey = () => ['updateRestockEmailPreference'] as const;

export const getUpdateRestockEmailPreferenceMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateRestockEmailPreference>>, TError,UpdateRestockEmailPreferenceMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof updateRestockEmailPreference>>, TError,UpdateRestockEmailPreferenceMutationVariables, TContext> => {

const mutationKey = getUpdateRestockEmailPreferenceMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateRestockEmailPreference>>, UpdateRestockEmailPreferenceMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  updateRestockEmailPreference(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type UpdateRestockEmailPreferenceMutationResult = NonNullable<Awaited<ReturnType<typeof updateRestockEmailPreference>>>
    export type UpdateRestockEmailPreferenceMutationBody = RestockEmailPreferenceDto
    export type UpdateRestockEmailPreferenceMutationError = ErrorType<ProblemDetail>
    export type UpdateRestockEmailPreferenceMutationVariables = {data: RestockEmailPreferenceDto}

    /**
 * Activa o desactiva el correo de reposición del cliente autenticado (rol CUSTOMER). Es idempotente: repetir el valor actual responde 200 sin cambios. Desactivarlo no impide los avisos dentro de la tienda y reactivarlo no envía los avisos anteriores.
 * @summary Cambiar mi preferencia del correo de reposición
 */
export const useUpdateRestockEmailPreference = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateRestockEmailPreference>>, TError,UpdateRestockEmailPreferenceMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateRestockEmailPreference>>,
        TError,
        UpdateRestockEmailPreferenceMutationVariables,
        TContext
      > => {
      return useMutation(getUpdateRestockEmailPreferenceMutationOptions(options), queryClient);
    }
