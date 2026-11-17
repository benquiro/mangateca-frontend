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
  FindWishlistedProductIdsParams,
  ListWishlistItemsParams,
  PageResponseWishlistItemResponse,
  ProblemDetail,
  WishlistProductIdsResponse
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

export const getListWishlistItemsUrl = (params?: ListWishlistItemsParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/users/me/wishlist-items?${stringifiedParams}` : `/api/v1/users/me/wishlist-items`
}

/**
 * Lista, paginada y del producto añadido más recientemente al más antiguo, la lista de deseos del cliente autenticado (rol CUSTOMER), con título, portada, precio y disponibilidad actuales de cada producto. `price` solo aparece si el producto está publicado, aunque esté agotado; `available` es verdadero solo si el producto está publicado y tiene al menos 1 unidad. Nunca expone el número de unidades. No modifica datos.
 * @summary Mi lista de deseos (US2)
 */
export const listWishlistItems = async (params?: ListWishlistItemsParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseWishlistItemResponse> => {

  return httpClient<PageResponseWishlistItemResponse>(getListWishlistItemsUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getListWishlistItemsQueryKey = (params?: ListWishlistItemsParams,) => {
    return [
    `/api/v1/users/me/wishlist-items`, ...(params ? [params] : [])
    ] as const;
    }


export const getListWishlistItemsQueryOptions = <TData = Awaited<ReturnType<typeof listWishlistItems>>, TError = ErrorType<ProblemDetail>>(params?: ListWishlistItemsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listWishlistItems>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListWishlistItemsQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listWishlistItems>>> = ({ signal }) => listWishlistItems(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listWishlistItems>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListWishlistItemsQueryResult = NonNullable<Awaited<ReturnType<typeof listWishlistItems>>>
export type ListWishlistItemsQueryError = ErrorType<ProblemDetail>


/**
 * Lista, paginada y del producto añadido más recientemente al más antiguo, la lista de deseos del cliente autenticado (rol CUSTOMER), con título, portada, precio y disponibilidad actuales de cada producto. `price` solo aparece si el producto está publicado, aunque esté agotado; `available` es verdadero solo si el producto está publicado y tiene al menos 1 unidad. Nunca expone el número de unidades. No modifica datos.
 * @summary Mi lista de deseos (US2)
 */
export function useListWishlistItems<TData = Awaited<ReturnType<typeof listWishlistItems>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  ListWishlistItemsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listWishlistItems>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listWishlistItems>>,
          TError,
          Awaited<ReturnType<typeof listWishlistItems>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Lista, paginada y del producto añadido más recientemente al más antiguo, la lista de deseos del cliente autenticado (rol CUSTOMER), con título, portada, precio y disponibilidad actuales de cada producto. `price` solo aparece si el producto está publicado, aunque esté agotado; `available` es verdadero solo si el producto está publicado y tiene al menos 1 unidad. Nunca expone el número de unidades. No modifica datos.
 * @summary Mi lista de deseos (US2)
 */
export function useListWishlistItems<TData = Awaited<ReturnType<typeof listWishlistItems>>, TError = ErrorType<ProblemDetail>>(
 params?: ListWishlistItemsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listWishlistItems>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listWishlistItems>>,
          TError,
          Awaited<ReturnType<typeof listWishlistItems>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Lista, paginada y del producto añadido más recientemente al más antiguo, la lista de deseos del cliente autenticado (rol CUSTOMER), con título, portada, precio y disponibilidad actuales de cada producto. `price` solo aparece si el producto está publicado, aunque esté agotado; `available` es verdadero solo si el producto está publicado y tiene al menos 1 unidad. Nunca expone el número de unidades. No modifica datos.
 * @summary Mi lista de deseos (US2)
 */
export function useListWishlistItems<TData = Awaited<ReturnType<typeof listWishlistItems>>, TError = ErrorType<ProblemDetail>>(
 params?: ListWishlistItemsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listWishlistItems>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Lista, paginada y del producto añadido más recientemente al más antiguo, la lista de deseos del cliente autenticado (rol CUSTOMER), con título, portada, precio y disponibilidad actuales de cada producto. `price` solo aparece si el producto está publicado, aunque esté agotado; `available` es verdadero solo si el producto está publicado y tiene al menos 1 unidad. Nunca expone el número de unidades. No modifica datos.
 * @summary Mi lista de deseos (US2)
 */
export function useListWishlistItems<TData = Awaited<ReturnType<typeof listWishlistItems>>, TError = ErrorType<ProblemDetail>>(
 params?: ListWishlistItemsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listWishlistItems>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListWishlistItemsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getRemoveWishlistItemUrl = (productId: string,) => {




  return `/api/v1/users/me/wishlist-items/${productId}`
}

/**
 * Quita un producto de la lista de deseos del cliente autenticado (rol CUSTOMER). Es idempotente: responde 204 aunque el producto no esté en la lista y sea cual sea su estado actual. Tras quitarlo, el producto deja de generar avisos de reposición nuevos para el cliente.
 * @summary Quitar un producto de mi lista de deseos (US1)
 */
export const removeWishlistItem = async (productId: string, options?: Parameters<typeof httpClient>[1]): Promise<void> => {

  return httpClient<void>(getRemoveWishlistItemUrl(productId),
  {
    ...options,
    method: 'DELETE'


  }
);}





export const getRemoveWishlistItemMutationKey = () => ['removeWishlistItem'] as const;

export const getRemoveWishlistItemMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof removeWishlistItem>>, TError,RemoveWishlistItemMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof removeWishlistItem>>, TError,RemoveWishlistItemMutationVariables, TContext> => {

const mutationKey = getRemoveWishlistItemMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof removeWishlistItem>>, RemoveWishlistItemMutationVariables> = (props) => {
          const {productId} = props ?? {};

          return  removeWishlistItem(productId,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type RemoveWishlistItemMutationResult = NonNullable<Awaited<ReturnType<typeof removeWishlistItem>>>

    export type RemoveWishlistItemMutationError = ErrorType<ProblemDetail>
    export type RemoveWishlistItemMutationVariables = {productId: string}

    /**
 * Quita un producto de la lista de deseos del cliente autenticado (rol CUSTOMER). Es idempotente: responde 204 aunque el producto no esté en la lista y sea cual sea su estado actual. Tras quitarlo, el producto deja de generar avisos de reposición nuevos para el cliente.
 * @summary Quitar un producto de mi lista de deseos (US1)
 */
export const useRemoveWishlistItem = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof removeWishlistItem>>, TError,RemoveWishlistItemMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof removeWishlistItem>>,
        TError,
        RemoveWishlistItemMutationVariables,
        TContext
      > => {
      return useMutation(getRemoveWishlistItemMutationOptions(options), queryClient);
    }
    export const getAddWishlistItemUrl = (productId: string,) => {




  return `/api/v1/users/me/wishlist-items/${productId}`
}

/**
 * Añade un producto publicado a la lista de deseos del cliente autenticado (rol CUSTOMER). Es idempotente: si el producto ya está en la lista, responde 204 sin cambios y sin comprobar el límite. Mientras el producto esté en la lista, el cliente recibirá un aviso de reposición cuando ese producto, estando agotado, vuelva a tener stock. Orden de comprobación: producto existente y publicado (404) -> ya está (204) -> lista llena, máximo 100 (409 `wishlist-full`) -> alta.
 * @summary Añadir un producto a mi lista de deseos (US1)
 */
export const addWishlistItem = async (productId: string, options?: Parameters<typeof httpClient>[1]): Promise<void> => {

  return httpClient<void>(getAddWishlistItemUrl(productId),
  {
    ...options,
    method: 'PUT'


  }
);}





export const getAddWishlistItemMutationKey = () => ['addWishlistItem'] as const;

export const getAddWishlistItemMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof addWishlistItem>>, TError,AddWishlistItemMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof addWishlistItem>>, TError,AddWishlistItemMutationVariables, TContext> => {

const mutationKey = getAddWishlistItemMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof addWishlistItem>>, AddWishlistItemMutationVariables> = (props) => {
          const {productId} = props ?? {};

          return  addWishlistItem(productId,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AddWishlistItemMutationResult = NonNullable<Awaited<ReturnType<typeof addWishlistItem>>>

    export type AddWishlistItemMutationError = ErrorType<ProblemDetail>
    export type AddWishlistItemMutationVariables = {productId: string}

    /**
 * Añade un producto publicado a la lista de deseos del cliente autenticado (rol CUSTOMER). Es idempotente: si el producto ya está en la lista, responde 204 sin cambios y sin comprobar el límite. Mientras el producto esté en la lista, el cliente recibirá un aviso de reposición cuando ese producto, estando agotado, vuelva a tener stock. Orden de comprobación: producto existente y publicado (404) -> ya está (204) -> lista llena, máximo 100 (409 `wishlist-full`) -> alta.
 * @summary Añadir un producto a mi lista de deseos (US1)
 */
export const useAddWishlistItem = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof addWishlistItem>>, TError,AddWishlistItemMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof addWishlistItem>>,
        TError,
        AddWishlistItemMutationVariables,
        TContext
      > => {
      return useMutation(getAddWishlistItemMutationOptions(options), queryClient);
    }
    export const getFindWishlistedProductIdsUrl = (params: FindWishlistedProductIdsParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {
    const explodeParameters = ["productId"];

    if (Array.isArray(value) && explodeParameters.includes(key)) {
      value.forEach((v) => {
        normalizedParams.append(key, v === null ? 'null' : String(v));
      });
      return;
    }


  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/users/me/wishlist-product-ids?${stringifiedParams}` : `/api/v1/users/me/wishlist-product-ids`
}

/**
 * Recibe de 1 a 100 valores `productId` (parámetro repetido) y devuelve cuáles de ellos están en la lista de deseos del cliente autenticado (rol CUSTOMER), sea cual sea su estado actual. Sirve para marcar el icono de favorito en un listado sin cargar toda la lista: no pagina ni carga los productos. No modifica datos.
 * @summary Cuáles de estos productos están en mi lista (US2)
 */
export const findWishlistedProductIds = async (params: FindWishlistedProductIdsParams, options?: Parameters<typeof httpClient>[1]): Promise<WishlistProductIdsResponse> => {

  return httpClient<WishlistProductIdsResponse>(getFindWishlistedProductIdsUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getFindWishlistedProductIdsQueryKey = (params?: FindWishlistedProductIdsParams,) => {
    return [
    `/api/v1/users/me/wishlist-product-ids`, ...(params ? [params] : [])
    ] as const;
    }


export const getFindWishlistedProductIdsQueryOptions = <TData = Awaited<ReturnType<typeof findWishlistedProductIds>>, TError = ErrorType<ProblemDetail>>(params: FindWishlistedProductIdsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof findWishlistedProductIds>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getFindWishlistedProductIdsQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof findWishlistedProductIds>>> = ({ signal }) => findWishlistedProductIds(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof findWishlistedProductIds>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type FindWishlistedProductIdsQueryResult = NonNullable<Awaited<ReturnType<typeof findWishlistedProductIds>>>
export type FindWishlistedProductIdsQueryError = ErrorType<ProblemDetail>


/**
 * Recibe de 1 a 100 valores `productId` (parámetro repetido) y devuelve cuáles de ellos están en la lista de deseos del cliente autenticado (rol CUSTOMER), sea cual sea su estado actual. Sirve para marcar el icono de favorito en un listado sin cargar toda la lista: no pagina ni carga los productos. No modifica datos.
 * @summary Cuáles de estos productos están en mi lista (US2)
 */
export function useFindWishlistedProductIds<TData = Awaited<ReturnType<typeof findWishlistedProductIds>>, TError = ErrorType<ProblemDetail>>(
 params: FindWishlistedProductIdsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof findWishlistedProductIds>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof findWishlistedProductIds>>,
          TError,
          Awaited<ReturnType<typeof findWishlistedProductIds>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Recibe de 1 a 100 valores `productId` (parámetro repetido) y devuelve cuáles de ellos están en la lista de deseos del cliente autenticado (rol CUSTOMER), sea cual sea su estado actual. Sirve para marcar el icono de favorito en un listado sin cargar toda la lista: no pagina ni carga los productos. No modifica datos.
 * @summary Cuáles de estos productos están en mi lista (US2)
 */
export function useFindWishlistedProductIds<TData = Awaited<ReturnType<typeof findWishlistedProductIds>>, TError = ErrorType<ProblemDetail>>(
 params: FindWishlistedProductIdsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof findWishlistedProductIds>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof findWishlistedProductIds>>,
          TError,
          Awaited<ReturnType<typeof findWishlistedProductIds>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Recibe de 1 a 100 valores `productId` (parámetro repetido) y devuelve cuáles de ellos están en la lista de deseos del cliente autenticado (rol CUSTOMER), sea cual sea su estado actual. Sirve para marcar el icono de favorito en un listado sin cargar toda la lista: no pagina ni carga los productos. No modifica datos.
 * @summary Cuáles de estos productos están en mi lista (US2)
 */
export function useFindWishlistedProductIds<TData = Awaited<ReturnType<typeof findWishlistedProductIds>>, TError = ErrorType<ProblemDetail>>(
 params: FindWishlistedProductIdsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof findWishlistedProductIds>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Recibe de 1 a 100 valores `productId` (parámetro repetido) y devuelve cuáles de ellos están en la lista de deseos del cliente autenticado (rol CUSTOMER), sea cual sea su estado actual. Sirve para marcar el icono de favorito en un listado sin cargar toda la lista: no pagina ni carga los productos. No modifica datos.
 * @summary Cuáles de estos productos están en mi lista (US2)
 */
export function useFindWishlistedProductIds<TData = Awaited<ReturnType<typeof findWishlistedProductIds>>, TError = ErrorType<ProblemDetail>>(
 params: FindWishlistedProductIdsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof findWishlistedProductIds>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getFindWishlistedProductIdsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






