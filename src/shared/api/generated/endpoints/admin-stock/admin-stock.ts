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
  ListStockLevelsParams,
  ListStockMovementsParams,
  PageResponseStockLevelItemResponse,
  PageResponseStockMovementResponse,
  ProblemDetail,
  StockAdjustmentRequest,
  StockAdjustmentResponse,
  StockResponse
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

export const getGetStockUrl = (id: string,) => {




  return `/api/v1/admin/products/${id}/stock`
}

/**
 * Producto en cualquier estado. Si nunca se ajustó: quantity 0, version 0 y updatedAt = fecha de creación del producto.
 * @summary Consultar el stock de un producto
 */
export const getStock = async (id: string, options?: Parameters<typeof httpClient>[1]): Promise<StockResponse> => {

  return httpClient<StockResponse>(getGetStockUrl(id),
  {
    ...options,
    method: 'GET'


  }
);}





export const getGetStockQueryKey = (id: string,) => {
    return [
    `/api/v1/admin/products/${id}/stock`
    ] as const;
    }


export const getGetStockQueryOptions = <TData = Awaited<ReturnType<typeof getStock>>, TError = ErrorType<ProblemDetail>>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getStock>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetStockQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getStock>>> = ({ signal }) => getStock(id, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getStock>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetStockQueryResult = NonNullable<Awaited<ReturnType<typeof getStock>>>
export type GetStockQueryError = ErrorType<ProblemDetail>


/**
 * Producto en cualquier estado. Si nunca se ajustó: quantity 0, version 0 y updatedAt = fecha de creación del producto.
 * @summary Consultar el stock de un producto
 */
export function useGetStock<TData = Awaited<ReturnType<typeof getStock>>, TError = ErrorType<ProblemDetail>>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getStock>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getStock>>,
          TError,
          Awaited<ReturnType<typeof getStock>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Producto en cualquier estado. Si nunca se ajustó: quantity 0, version 0 y updatedAt = fecha de creación del producto.
 * @summary Consultar el stock de un producto
 */
export function useGetStock<TData = Awaited<ReturnType<typeof getStock>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getStock>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getStock>>,
          TError,
          Awaited<ReturnType<typeof getStock>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Producto en cualquier estado. Si nunca se ajustó: quantity 0, version 0 y updatedAt = fecha de creación del producto.
 * @summary Consultar el stock de un producto
 */
export function useGetStock<TData = Awaited<ReturnType<typeof getStock>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getStock>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Producto en cualquier estado. Si nunca se ajustó: quantity 0, version 0 y updatedAt = fecha de creación del producto.
 * @summary Consultar el stock de un producto
 */
export function useGetStock<TData = Awaited<ReturnType<typeof getStock>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getStock>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetStockQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getListStockMovementsUrl = (id: string,
    params?: ListStockMovementsParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/admin/products/${id}/stock-movements?${stringifiedParams}` : `/api/v1/admin/products/${id}/stock-movements`
}

/**
 * Del más reciente al más antiguo (orden fijo, sin sort). Producto sin ajustes => página vacía.
 * @summary Historial de movimientos
 */
export const listStockMovements = async (id: string,
    params?: ListStockMovementsParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseStockMovementResponse> => {

  return httpClient<PageResponseStockMovementResponse>(getListStockMovementsUrl(id,params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getListStockMovementsQueryKey = (id: string,
    params?: ListStockMovementsParams,) => {
    return [
    `/api/v1/admin/products/${id}/stock-movements`, ...(params ? [params] : [])
    ] as const;
    }


export const getListStockMovementsQueryOptions = <TData = Awaited<ReturnType<typeof listStockMovements>>, TError = ErrorType<ProblemDetail>>(id: string,
    params?: ListStockMovementsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listStockMovements>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListStockMovementsQueryKey(id,params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listStockMovements>>> = ({ signal }) => listStockMovements(id,params, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listStockMovements>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListStockMovementsQueryResult = NonNullable<Awaited<ReturnType<typeof listStockMovements>>>
export type ListStockMovementsQueryError = ErrorType<ProblemDetail>


/**
 * Del más reciente al más antiguo (orden fijo, sin sort). Producto sin ajustes => página vacía.
 * @summary Historial de movimientos
 */
export function useListStockMovements<TData = Awaited<ReturnType<typeof listStockMovements>>, TError = ErrorType<ProblemDetail>>(
 id: string,
    params: undefined |  ListStockMovementsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listStockMovements>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listStockMovements>>,
          TError,
          Awaited<ReturnType<typeof listStockMovements>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Del más reciente al más antiguo (orden fijo, sin sort). Producto sin ajustes => página vacía.
 * @summary Historial de movimientos
 */
export function useListStockMovements<TData = Awaited<ReturnType<typeof listStockMovements>>, TError = ErrorType<ProblemDetail>>(
 id: string,
    params?: ListStockMovementsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listStockMovements>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listStockMovements>>,
          TError,
          Awaited<ReturnType<typeof listStockMovements>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Del más reciente al más antiguo (orden fijo, sin sort). Producto sin ajustes => página vacía.
 * @summary Historial de movimientos
 */
export function useListStockMovements<TData = Awaited<ReturnType<typeof listStockMovements>>, TError = ErrorType<ProblemDetail>>(
 id: string,
    params?: ListStockMovementsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listStockMovements>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Del más reciente al más antiguo (orden fijo, sin sort). Producto sin ajustes => página vacía.
 * @summary Historial de movimientos
 */
export function useListStockMovements<TData = Awaited<ReturnType<typeof listStockMovements>>, TError = ErrorType<ProblemDetail>>(
 id: string,
    params?: ListStockMovementsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listStockMovements>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListStockMovementsQueryOptions(id,params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getCreateStockMovementUrl = (id: string,) => {




  return `/api/v1/admin/products/${id}/stock-movements`
}

/**
 * Aplica el ajuste y registra el movimiento en la misma transacción. El administrador sale del token (sub y email), nunca del cuerpo. Orden de comprobaciones: cuerpo (400) -> producto existe (404) -> versión (409 stale-stock-version) -> stock suficiente (409 insufficient-stock). Sin cabecera Location.
 * @summary Ajustar el stock
 */
export const createStockMovement = async (id: string,
    stockAdjustmentRequest: StockAdjustmentRequest, options?: Parameters<typeof httpClient>[1]): Promise<StockAdjustmentResponse> => {

  return httpClient<StockAdjustmentResponse>(getCreateStockMovementUrl(id),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(stockAdjustmentRequest)
  }
);}





export const getCreateStockMovementMutationKey = () => ['createStockMovement'] as const;

export const getCreateStockMovementMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createStockMovement>>, TError,CreateStockMovementMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof createStockMovement>>, TError,CreateStockMovementMutationVariables, TContext> => {

const mutationKey = getCreateStockMovementMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createStockMovement>>, CreateStockMovementMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  createStockMovement(id,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type CreateStockMovementMutationResult = NonNullable<Awaited<ReturnType<typeof createStockMovement>>>
    export type CreateStockMovementMutationBody = StockAdjustmentRequest
    export type CreateStockMovementMutationError = ErrorType<ProblemDetail>
    export type CreateStockMovementMutationVariables = {id: string;data: StockAdjustmentRequest}

    /**
 * Aplica el ajuste y registra el movimiento en la misma transacción. El administrador sale del token (sub y email), nunca del cuerpo. Orden de comprobaciones: cuerpo (400) -> producto existe (404) -> versión (409 stale-stock-version) -> stock suficiente (409 insufficient-stock). Sin cabecera Location.
 * @summary Ajustar el stock
 */
export const useCreateStockMovement = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createStockMovement>>, TError,CreateStockMovementMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createStockMovement>>,
        TError,
        CreateStockMovementMutationVariables,
        TContext
      > => {
      return useMutation(getCreateStockMovementMutationOptions(options), queryClient);
    }
    export const getListStockLevelsUrl = (params?: ListStockLevelsParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/admin/stock-levels?${stringifiedParams}` : `/api/v1/admin/stock-levels`
}

/**
 * Ordenado por quantity ascendente y, a igual cantidad, por productId. Filtros combinables: lowStock (quantity <= umbral) y status (estado de publicación). Un producto recién creado aparece cuando se crea su fila de stock (asíncrono).
 * @summary Listado de stocks
 */
export const listStockLevels = async (params?: ListStockLevelsParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseStockLevelItemResponse> => {

  return httpClient<PageResponseStockLevelItemResponse>(getListStockLevelsUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getListStockLevelsQueryKey = (params?: ListStockLevelsParams,) => {
    return [
    `/api/v1/admin/stock-levels`, ...(params ? [params] : [])
    ] as const;
    }


export const getListStockLevelsQueryOptions = <TData = Awaited<ReturnType<typeof listStockLevels>>, TError = ErrorType<ProblemDetail>>(params?: ListStockLevelsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listStockLevels>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListStockLevelsQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listStockLevels>>> = ({ signal }) => listStockLevels(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listStockLevels>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListStockLevelsQueryResult = NonNullable<Awaited<ReturnType<typeof listStockLevels>>>
export type ListStockLevelsQueryError = ErrorType<ProblemDetail>


/**
 * Ordenado por quantity ascendente y, a igual cantidad, por productId. Filtros combinables: lowStock (quantity <= umbral) y status (estado de publicación). Un producto recién creado aparece cuando se crea su fila de stock (asíncrono).
 * @summary Listado de stocks
 */
export function useListStockLevels<TData = Awaited<ReturnType<typeof listStockLevels>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  ListStockLevelsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listStockLevels>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listStockLevels>>,
          TError,
          Awaited<ReturnType<typeof listStockLevels>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Ordenado por quantity ascendente y, a igual cantidad, por productId. Filtros combinables: lowStock (quantity <= umbral) y status (estado de publicación). Un producto recién creado aparece cuando se crea su fila de stock (asíncrono).
 * @summary Listado de stocks
 */
export function useListStockLevels<TData = Awaited<ReturnType<typeof listStockLevels>>, TError = ErrorType<ProblemDetail>>(
 params?: ListStockLevelsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listStockLevels>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listStockLevels>>,
          TError,
          Awaited<ReturnType<typeof listStockLevels>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Ordenado por quantity ascendente y, a igual cantidad, por productId. Filtros combinables: lowStock (quantity <= umbral) y status (estado de publicación). Un producto recién creado aparece cuando se crea su fila de stock (asíncrono).
 * @summary Listado de stocks
 */
export function useListStockLevels<TData = Awaited<ReturnType<typeof listStockLevels>>, TError = ErrorType<ProblemDetail>>(
 params?: ListStockLevelsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listStockLevels>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Ordenado por quantity ascendente y, a igual cantidad, por productId. Filtros combinables: lowStock (quantity <= umbral) y status (estado de publicación). Un producto recién creado aparece cuando se crea su fila de stock (asíncrono).
 * @summary Listado de stocks
 */
export function useListStockLevels<TData = Awaited<ReturnType<typeof listStockLevels>>, TError = ErrorType<ProblemDetail>>(
 params?: ListStockLevelsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listStockLevels>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListStockLevelsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






