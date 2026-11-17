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
  ListStockAvailabilitiesParams,
  ProblemDetail,
  StockAvailabilityResponse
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

export const getListStockAvailabilitiesUrl = (params: ListStockAvailabilitiesParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {
    const explodeParameters = ["productIds"];

    if (Array.isArray(value) && explodeParameters.includes(key)) {
      value.forEach((v) => {
        normalizedParams.append(key, v === null ? 'null' : String(v));
      });
      return;
    }


  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/stock-availabilities?${stringifiedParams}` : `/api/v1/stock-availabilities`
}

/**
 * Operación anónima: no requiere autenticación ni rol. Recibe en `productIds` entre 1 y 100 identificadores de producto, repitiendo el parámetro (`productIds=<id1>&productIds=<id2>`) o separándolos por comas (los repetidos cuentan para el límite) y devuelve, para cada producto publicado, si está disponible (`available` verdadero) o agotado, en el orden de la petición y sin repetir. Los productos inexistentes o no publicados se omiten de la respuesta. No expone cantidades de stock. Responde 400 si `productIds` falta, está vacío, supera los 100 elementos o contiene un valor que no es un UUID.
 * @summary Consultar la disponibilidad de hasta 100 productos
 */
export const listStockAvailabilities = async (params: ListStockAvailabilitiesParams, options?: Parameters<typeof httpClient>[1]): Promise<StockAvailabilityResponse[]> => {

  return httpClient<StockAvailabilityResponse[]>(getListStockAvailabilitiesUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getListStockAvailabilitiesQueryKey = (params?: ListStockAvailabilitiesParams,) => {
    return [
    `/api/v1/stock-availabilities`, ...(params ? [params] : [])
    ] as const;
    }


export const getListStockAvailabilitiesQueryOptions = <TData = Awaited<ReturnType<typeof listStockAvailabilities>>, TError = ErrorType<ProblemDetail>>(params: ListStockAvailabilitiesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listStockAvailabilities>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListStockAvailabilitiesQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listStockAvailabilities>>> = ({ signal }) => listStockAvailabilities(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listStockAvailabilities>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListStockAvailabilitiesQueryResult = NonNullable<Awaited<ReturnType<typeof listStockAvailabilities>>>
export type ListStockAvailabilitiesQueryError = ErrorType<ProblemDetail>


/**
 * Operación anónima: no requiere autenticación ni rol. Recibe en `productIds` entre 1 y 100 identificadores de producto, repitiendo el parámetro (`productIds=<id1>&productIds=<id2>`) o separándolos por comas (los repetidos cuentan para el límite) y devuelve, para cada producto publicado, si está disponible (`available` verdadero) o agotado, en el orden de la petición y sin repetir. Los productos inexistentes o no publicados se omiten de la respuesta. No expone cantidades de stock. Responde 400 si `productIds` falta, está vacío, supera los 100 elementos o contiene un valor que no es un UUID.
 * @summary Consultar la disponibilidad de hasta 100 productos
 */
export function useListStockAvailabilities<TData = Awaited<ReturnType<typeof listStockAvailabilities>>, TError = ErrorType<ProblemDetail>>(
 params: ListStockAvailabilitiesParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listStockAvailabilities>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listStockAvailabilities>>,
          TError,
          Awaited<ReturnType<typeof listStockAvailabilities>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Recibe en `productIds` entre 1 y 100 identificadores de producto, repitiendo el parámetro (`productIds=<id1>&productIds=<id2>`) o separándolos por comas (los repetidos cuentan para el límite) y devuelve, para cada producto publicado, si está disponible (`available` verdadero) o agotado, en el orden de la petición y sin repetir. Los productos inexistentes o no publicados se omiten de la respuesta. No expone cantidades de stock. Responde 400 si `productIds` falta, está vacío, supera los 100 elementos o contiene un valor que no es un UUID.
 * @summary Consultar la disponibilidad de hasta 100 productos
 */
export function useListStockAvailabilities<TData = Awaited<ReturnType<typeof listStockAvailabilities>>, TError = ErrorType<ProblemDetail>>(
 params: ListStockAvailabilitiesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listStockAvailabilities>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listStockAvailabilities>>,
          TError,
          Awaited<ReturnType<typeof listStockAvailabilities>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Recibe en `productIds` entre 1 y 100 identificadores de producto, repitiendo el parámetro (`productIds=<id1>&productIds=<id2>`) o separándolos por comas (los repetidos cuentan para el límite) y devuelve, para cada producto publicado, si está disponible (`available` verdadero) o agotado, en el orden de la petición y sin repetir. Los productos inexistentes o no publicados se omiten de la respuesta. No expone cantidades de stock. Responde 400 si `productIds` falta, está vacío, supera los 100 elementos o contiene un valor que no es un UUID.
 * @summary Consultar la disponibilidad de hasta 100 productos
 */
export function useListStockAvailabilities<TData = Awaited<ReturnType<typeof listStockAvailabilities>>, TError = ErrorType<ProblemDetail>>(
 params: ListStockAvailabilitiesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listStockAvailabilities>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Recibe en `productIds` entre 1 y 100 identificadores de producto, repitiendo el parámetro (`productIds=<id1>&productIds=<id2>`) o separándolos por comas (los repetidos cuentan para el límite) y devuelve, para cada producto publicado, si está disponible (`available` verdadero) o agotado, en el orden de la petición y sin repetir. Los productos inexistentes o no publicados se omiten de la respuesta. No expone cantidades de stock. Responde 400 si `productIds` falta, está vacío, supera los 100 elementos o contiene un valor que no es un UUID.
 * @summary Consultar la disponibilidad de hasta 100 productos
 */
export function useListStockAvailabilities<TData = Awaited<ReturnType<typeof listStockAvailabilities>>, TError = ErrorType<ProblemDetail>>(
 params: ListStockAvailabilitiesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listStockAvailabilities>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListStockAvailabilitiesQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






