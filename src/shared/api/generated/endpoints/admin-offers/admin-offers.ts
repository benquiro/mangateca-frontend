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
  AdminProductOfferRequest,
  AdminProductOfferResponse,
  ProblemDetail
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

export const getListProductOffersUrl = (id: string,) => {




  return `/api/v1/admin/products/${id}/offers`
}

/**
 * Devuelve las ofertas pasadas, vigentes y futuras del producto ordenadas por `startsAt`; `active` indica si rige ahora.
 * @summary Todas las ofertas de un producto, por inicio
 */
export const listProductOffers = async (id: string, options?: Parameters<typeof httpClient>[1]): Promise<AdminProductOfferResponse[]> => {

  return httpClient<AdminProductOfferResponse[]>(getListProductOffersUrl(id),
  {
    ...options,
    method: 'GET'


  }
);}





export const getListProductOffersQueryKey = (id: string,) => {
    return [
    `/api/v1/admin/products/${id}/offers`
    ] as const;
    }


export const getListProductOffersQueryOptions = <TData = Awaited<ReturnType<typeof listProductOffers>>, TError = ErrorType<ProblemDetail>>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listProductOffers>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListProductOffersQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listProductOffers>>> = ({ signal }) => listProductOffers(id, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listProductOffers>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListProductOffersQueryResult = NonNullable<Awaited<ReturnType<typeof listProductOffers>>>
export type ListProductOffersQueryError = ErrorType<ProblemDetail>


/**
 * Devuelve las ofertas pasadas, vigentes y futuras del producto ordenadas por `startsAt`; `active` indica si rige ahora.
 * @summary Todas las ofertas de un producto, por inicio
 */
export function useListProductOffers<TData = Awaited<ReturnType<typeof listProductOffers>>, TError = ErrorType<ProblemDetail>>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listProductOffers>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listProductOffers>>,
          TError,
          Awaited<ReturnType<typeof listProductOffers>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve las ofertas pasadas, vigentes y futuras del producto ordenadas por `startsAt`; `active` indica si rige ahora.
 * @summary Todas las ofertas de un producto, por inicio
 */
export function useListProductOffers<TData = Awaited<ReturnType<typeof listProductOffers>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listProductOffers>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listProductOffers>>,
          TError,
          Awaited<ReturnType<typeof listProductOffers>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve las ofertas pasadas, vigentes y futuras del producto ordenadas por `startsAt`; `active` indica si rige ahora.
 * @summary Todas las ofertas de un producto, por inicio
 */
export function useListProductOffers<TData = Awaited<ReturnType<typeof listProductOffers>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listProductOffers>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve las ofertas pasadas, vigentes y futuras del producto ordenadas por `startsAt`; `active` indica si rige ahora.
 * @summary Todas las ofertas de un producto, por inicio
 */
export function useListProductOffers<TData = Awaited<ReturnType<typeof listProductOffers>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listProductOffers>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListProductOffersQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getCreateProductOfferUrl = (id: string,) => {




  return `/api/v1/admin/products/${id}/offers`
}

/**
 * El periodo es `[startsAt, endsAt)`. Las ofertas de un mismo producto no pueden solaparse (409 `offer-overlap`); `previousPrice` debe ser mayor que `salePrice` y `endsAt` posterior a `startsAt` (400 por campo).
 * @summary Crear una oferta del producto
 */
export const createProductOffer = async (id: string,
    adminProductOfferRequest: AdminProductOfferRequest, options?: Parameters<typeof httpClient>[1]): Promise<AdminProductOfferResponse> => {

  return httpClient<AdminProductOfferResponse>(getCreateProductOfferUrl(id),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(adminProductOfferRequest)
  }
);}





export const getCreateProductOfferMutationKey = () => ['createProductOffer'] as const;

export const getCreateProductOfferMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createProductOffer>>, TError,CreateProductOfferMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof createProductOffer>>, TError,CreateProductOfferMutationVariables, TContext> => {

const mutationKey = getCreateProductOfferMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createProductOffer>>, CreateProductOfferMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  createProductOffer(id,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type CreateProductOfferMutationResult = NonNullable<Awaited<ReturnType<typeof createProductOffer>>>
    export type CreateProductOfferMutationBody = AdminProductOfferRequest
    export type CreateProductOfferMutationError = ErrorType<ProblemDetail>
    export type CreateProductOfferMutationVariables = {id: string;data: AdminProductOfferRequest}

    /**
 * El periodo es `[startsAt, endsAt)`. Las ofertas de un mismo producto no pueden solaparse (409 `offer-overlap`); `previousPrice` debe ser mayor que `salePrice` y `endsAt` posterior a `startsAt` (400 por campo).
 * @summary Crear una oferta del producto
 */
export const useCreateProductOffer = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createProductOffer>>, TError,CreateProductOfferMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createProductOffer>>,
        TError,
        CreateProductOfferMutationVariables,
        TContext
      > => {
      return useMutation(getCreateProductOfferMutationOptions(options), queryClient);
    }
    export const getDeleteProductOfferUrl = (id: string,
    offerId: string,) => {




  return `/api/v1/admin/products/${id}/offers/${offerId}`
}

/**
 * @summary Eliminar una oferta del producto
 */
export const deleteProductOffer = async (id: string,
    offerId: string, options?: Parameters<typeof httpClient>[1]): Promise<void> => {

  return httpClient<void>(getDeleteProductOfferUrl(id,offerId),
  {
    ...options,
    method: 'DELETE'


  }
);}





export const getDeleteProductOfferMutationKey = () => ['deleteProductOffer'] as const;

export const getDeleteProductOfferMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteProductOffer>>, TError,DeleteProductOfferMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof deleteProductOffer>>, TError,DeleteProductOfferMutationVariables, TContext> => {

const mutationKey = getDeleteProductOfferMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteProductOffer>>, DeleteProductOfferMutationVariables> = (props) => {
          const {id,offerId} = props ?? {};

          return  deleteProductOffer(id,offerId,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type DeleteProductOfferMutationResult = NonNullable<Awaited<ReturnType<typeof deleteProductOffer>>>

    export type DeleteProductOfferMutationError = ErrorType<ProblemDetail>
    export type DeleteProductOfferMutationVariables = {id: string;offerId: string}

    /** @summary Eliminar una oferta del producto */
export const useDeleteProductOffer = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteProductOffer>>, TError,DeleteProductOfferMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteProductOffer>>,
        TError,
        DeleteProductOfferMutationVariables,
        TContext
      > => {
      return useMutation(getDeleteProductOfferMutationOptions(options), queryClient);
    }
    export const getUpdateProductOfferUrl = (id: string,
    offerId: string,) => {




  return `/api/v1/admin/products/${id}/offers/${offerId}`
}

/**
 * @summary Reemplazar una oferta del producto
 */
export const updateProductOffer = async (id: string,
    offerId: string,
    adminProductOfferRequest: AdminProductOfferRequest, options?: Parameters<typeof httpClient>[1]): Promise<AdminProductOfferResponse> => {

  return httpClient<AdminProductOfferResponse>(getUpdateProductOfferUrl(id,offerId),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(adminProductOfferRequest)
  }
);}





export const getUpdateProductOfferMutationKey = () => ['updateProductOffer'] as const;

export const getUpdateProductOfferMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateProductOffer>>, TError,UpdateProductOfferMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof updateProductOffer>>, TError,UpdateProductOfferMutationVariables, TContext> => {

const mutationKey = getUpdateProductOfferMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateProductOffer>>, UpdateProductOfferMutationVariables> = (props) => {
          const {id,offerId,data} = props ?? {};

          return  updateProductOffer(id,offerId,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type UpdateProductOfferMutationResult = NonNullable<Awaited<ReturnType<typeof updateProductOffer>>>
    export type UpdateProductOfferMutationBody = AdminProductOfferRequest
    export type UpdateProductOfferMutationError = ErrorType<ProblemDetail>
    export type UpdateProductOfferMutationVariables = {id: string;offerId: string;data: AdminProductOfferRequest}

    /** @summary Reemplazar una oferta del producto */
export const useUpdateProductOffer = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateProductOffer>>, TError,UpdateProductOfferMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateProductOffer>>,
        TError,
        UpdateProductOfferMutationVariables,
        TContext
      > => {
      return useMutation(getUpdateProductOfferMutationOptions(options), queryClient);
    }
