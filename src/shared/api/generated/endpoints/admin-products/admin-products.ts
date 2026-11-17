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
  AdminDeleteProductParams,
  AdminListProductsParams,
  AdminProductDetailResponse,
  AdminProductImagesRequest,
  AdminProductRequest,
  AdminProductStatusRequest,
  PageResponseAdminProductSummaryResponse,
  ProblemDetail,
  ProductImageResponse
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

export const getAdminListProductsUrl = (params?: AdminListProductsParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/admin/products?${stringifiedParams}` : `/api/v1/admin/products`
}

/**
 * Requiere rol `ADMIN`. Lista productos en cualquier estado (`DRAFT`, `PUBLISHED`, `UNPUBLISHED`), filtrables opcionalmente por `status` y los mismos criterios de `listProducts`. `q` aplica las mismas reglas de coincidencia literal sobre título, autores, nombre de la serie (parcial) y sinopsis (palabra completa) o ISBN exacto (con o sin guiones), sin tolerancia a errores de escritura; admite además `sort=stock` y `sort=status` (con `,asc` o `,desc`); sin `sort`, conserva el orden por defecto `createdAt,desc`.
 * @summary Listar productos de todos los estados
 */
export const adminListProducts = async (params?: AdminListProductsParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseAdminProductSummaryResponse> => {

  return httpClient<PageResponseAdminProductSummaryResponse>(getAdminListProductsUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAdminListProductsQueryKey = (params?: AdminListProductsParams,) => {
    return [
    `/api/v1/admin/products`, ...(params ? [params] : [])
    ] as const;
    }


export const getAdminListProductsQueryOptions = <TData = Awaited<ReturnType<typeof adminListProducts>>, TError = ErrorType<ProblemDetail>>(params?: AdminListProductsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListProducts>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminListProductsQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminListProducts>>> = ({ signal }) => adminListProducts(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminListProducts>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AdminListProductsQueryResult = NonNullable<Awaited<ReturnType<typeof adminListProducts>>>
export type AdminListProductsQueryError = ErrorType<ProblemDetail>


/**
 * Requiere rol `ADMIN`. Lista productos en cualquier estado (`DRAFT`, `PUBLISHED`, `UNPUBLISHED`), filtrables opcionalmente por `status` y los mismos criterios de `listProducts`. `q` aplica las mismas reglas de coincidencia literal sobre título, autores, nombre de la serie (parcial) y sinopsis (palabra completa) o ISBN exacto (con o sin guiones), sin tolerancia a errores de escritura; admite además `sort=stock` y `sort=status` (con `,asc` o `,desc`); sin `sort`, conserva el orden por defecto `createdAt,desc`.
 * @summary Listar productos de todos los estados
 */
export function useAdminListProducts<TData = Awaited<ReturnType<typeof adminListProducts>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  AdminListProductsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListProducts>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminListProducts>>,
          TError,
          Awaited<ReturnType<typeof adminListProducts>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Requiere rol `ADMIN`. Lista productos en cualquier estado (`DRAFT`, `PUBLISHED`, `UNPUBLISHED`), filtrables opcionalmente por `status` y los mismos criterios de `listProducts`. `q` aplica las mismas reglas de coincidencia literal sobre título, autores, nombre de la serie (parcial) y sinopsis (palabra completa) o ISBN exacto (con o sin guiones), sin tolerancia a errores de escritura; admite además `sort=stock` y `sort=status` (con `,asc` o `,desc`); sin `sort`, conserva el orden por defecto `createdAt,desc`.
 * @summary Listar productos de todos los estados
 */
export function useAdminListProducts<TData = Awaited<ReturnType<typeof adminListProducts>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListProductsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListProducts>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminListProducts>>,
          TError,
          Awaited<ReturnType<typeof adminListProducts>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Requiere rol `ADMIN`. Lista productos en cualquier estado (`DRAFT`, `PUBLISHED`, `UNPUBLISHED`), filtrables opcionalmente por `status` y los mismos criterios de `listProducts`. `q` aplica las mismas reglas de coincidencia literal sobre título, autores, nombre de la serie (parcial) y sinopsis (palabra completa) o ISBN exacto (con o sin guiones), sin tolerancia a errores de escritura; admite además `sort=stock` y `sort=status` (con `,asc` o `,desc`); sin `sort`, conserva el orden por defecto `createdAt,desc`.
 * @summary Listar productos de todos los estados
 */
export function useAdminListProducts<TData = Awaited<ReturnType<typeof adminListProducts>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListProductsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListProducts>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Requiere rol `ADMIN`. Lista productos en cualquier estado (`DRAFT`, `PUBLISHED`, `UNPUBLISHED`), filtrables opcionalmente por `status` y los mismos criterios de `listProducts`. `q` aplica las mismas reglas de coincidencia literal sobre título, autores, nombre de la serie (parcial) y sinopsis (palabra completa) o ISBN exacto (con o sin guiones), sin tolerancia a errores de escritura; admite además `sort=stock` y `sort=status` (con `,asc` o `,desc`); sin `sort`, conserva el orden por defecto `createdAt,desc`.
 * @summary Listar productos de todos los estados
 */
export function useAdminListProducts<TData = Awaited<ReturnType<typeof adminListProducts>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListProductsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListProducts>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAdminListProductsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getAdminCreateProductUrl = () => {




  return `/api/v1/admin/products`
}

/**
 * @summary Crear un producto en DRAFT
 */
export const adminCreateProduct = async (adminProductRequest: AdminProductRequest, options?: Parameters<typeof httpClient>[1]): Promise<AdminProductDetailResponse> => {

  return httpClient<AdminProductDetailResponse>(getAdminCreateProductUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(adminProductRequest)
  }
);}





export const getAdminCreateProductMutationKey = () => ['adminCreateProduct'] as const;

export const getAdminCreateProductMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminCreateProduct>>, TError,AdminCreateProductMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof adminCreateProduct>>, TError,AdminCreateProductMutationVariables, TContext> => {

const mutationKey = getAdminCreateProductMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof adminCreateProduct>>, AdminCreateProductMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  adminCreateProduct(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AdminCreateProductMutationResult = NonNullable<Awaited<ReturnType<typeof adminCreateProduct>>>
    export type AdminCreateProductMutationBody = AdminProductRequest
    export type AdminCreateProductMutationError = ErrorType<ProblemDetail>
    export type AdminCreateProductMutationVariables = {data: AdminProductRequest}

    /** @summary Crear un producto en DRAFT */
export const useAdminCreateProduct = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminCreateProduct>>, TError,AdminCreateProductMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof adminCreateProduct>>,
        TError,
        AdminCreateProductMutationVariables,
        TContext
      > => {
      return useMutation(getAdminCreateProductMutationOptions(options), queryClient);
    }
    export const getAdminDeleteProductUrl = (id: string,
    params: AdminDeleteProductParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/admin/products/${id}?${stringifiedParams}` : `/api/v1/admin/products/${id}`
}

/**
 * @summary Eliminar un producto en DRAFT
 */
export const adminDeleteProduct = async (id: string,
    params: AdminDeleteProductParams, options?: Parameters<typeof httpClient>[1]): Promise<void> => {

  return httpClient<void>(getAdminDeleteProductUrl(id,params),
  {
    ...options,
    method: 'DELETE'


  }
);}





export const getAdminDeleteProductMutationKey = () => ['adminDeleteProduct'] as const;

export const getAdminDeleteProductMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminDeleteProduct>>, TError,AdminDeleteProductMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof adminDeleteProduct>>, TError,AdminDeleteProductMutationVariables, TContext> => {

const mutationKey = getAdminDeleteProductMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof adminDeleteProduct>>, AdminDeleteProductMutationVariables> = (props) => {
          const {id,params} = props ?? {};

          return  adminDeleteProduct(id,params,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AdminDeleteProductMutationResult = NonNullable<Awaited<ReturnType<typeof adminDeleteProduct>>>

    export type AdminDeleteProductMutationError = ErrorType<ProblemDetail>
    export type AdminDeleteProductMutationVariables = {id: string;params: AdminDeleteProductParams}

    /** @summary Eliminar un producto en DRAFT */
export const useAdminDeleteProduct = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminDeleteProduct>>, TError,AdminDeleteProductMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof adminDeleteProduct>>,
        TError,
        AdminDeleteProductMutationVariables,
        TContext
      > => {
      return useMutation(getAdminDeleteProductMutationOptions(options), queryClient);
    }
    export const getAdminGetProductUrl = (id: string,) => {




  return `/api/v1/admin/products/${id}`
}

/**
 * @summary Obtener el detalle administrativo de un producto
 */
export const adminGetProduct = async (id: string, options?: Parameters<typeof httpClient>[1]): Promise<AdminProductDetailResponse> => {

  return httpClient<AdminProductDetailResponse>(getAdminGetProductUrl(id),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAdminGetProductQueryKey = (id: string,) => {
    return [
    `/api/v1/admin/products/${id}`
    ] as const;
    }


export const getAdminGetProductQueryOptions = <TData = Awaited<ReturnType<typeof adminGetProduct>>, TError = ErrorType<ProblemDetail>>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetProduct>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminGetProductQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminGetProduct>>> = ({ signal }) => adminGetProduct(id, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminGetProduct>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AdminGetProductQueryResult = NonNullable<Awaited<ReturnType<typeof adminGetProduct>>>
export type AdminGetProductQueryError = ErrorType<ProblemDetail>


/** @summary Obtener el detalle administrativo de un producto */
export function useAdminGetProduct<TData = Awaited<ReturnType<typeof adminGetProduct>>, TError = ErrorType<ProblemDetail>>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetProduct>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminGetProduct>>,
          TError,
          Awaited<ReturnType<typeof adminGetProduct>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Obtener el detalle administrativo de un producto */
export function useAdminGetProduct<TData = Awaited<ReturnType<typeof adminGetProduct>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetProduct>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminGetProduct>>,
          TError,
          Awaited<ReturnType<typeof adminGetProduct>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Obtener el detalle administrativo de un producto */
export function useAdminGetProduct<TData = Awaited<ReturnType<typeof adminGetProduct>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetProduct>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Obtener el detalle administrativo de un producto */
export function useAdminGetProduct<TData = Awaited<ReturnType<typeof adminGetProduct>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetProduct>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAdminGetProductQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getAdminReplaceProductUrl = (id: string,) => {




  return `/api/v1/admin/products/${id}`
}

/**
 * @summary Reemplazar un producto con control de versión
 */
export const adminReplaceProduct = async (id: string,
    adminProductRequest: AdminProductRequest, options?: Parameters<typeof httpClient>[1]): Promise<AdminProductDetailResponse> => {

  return httpClient<AdminProductDetailResponse>(getAdminReplaceProductUrl(id),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(adminProductRequest)
  }
);}





export const getAdminReplaceProductMutationKey = () => ['adminReplaceProduct'] as const;

export const getAdminReplaceProductMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminReplaceProduct>>, TError,AdminReplaceProductMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof adminReplaceProduct>>, TError,AdminReplaceProductMutationVariables, TContext> => {

const mutationKey = getAdminReplaceProductMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof adminReplaceProduct>>, AdminReplaceProductMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  adminReplaceProduct(id,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AdminReplaceProductMutationResult = NonNullable<Awaited<ReturnType<typeof adminReplaceProduct>>>
    export type AdminReplaceProductMutationBody = AdminProductRequest
    export type AdminReplaceProductMutationError = ErrorType<ProblemDetail>
    export type AdminReplaceProductMutationVariables = {id: string;data: AdminProductRequest}

    /** @summary Reemplazar un producto con control de versión */
export const useAdminReplaceProduct = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminReplaceProduct>>, TError,AdminReplaceProductMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof adminReplaceProduct>>,
        TError,
        AdminReplaceProductMutationVariables,
        TContext
      > => {
      return useMutation(getAdminReplaceProductMutationOptions(options), queryClient);
    }
    export const getReplaceProductImagesUrl = (id: string,) => {




  return `/api/v1/admin/products/${id}/images`
}

/**
 * Sustituye la galería completa (0 a 10 imágenes, en el orden enviado; `[]` la vacía). Cada `url` debe ser https y cada `altText` no vacío, de hasta 300 caracteres (400 por campo). Devuelve la galería guardada; la ficha pública la sirve en `images`.
 * @summary Reemplazar la galería de imágenes de un producto
 */
export const replaceProductImages = async (id: string,
    adminProductImagesRequest: AdminProductImagesRequest, options?: Parameters<typeof httpClient>[1]): Promise<ProductImageResponse[]> => {

  return httpClient<ProductImageResponse[]>(getReplaceProductImagesUrl(id),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(adminProductImagesRequest)
  }
);}





export const getReplaceProductImagesMutationKey = () => ['replaceProductImages'] as const;

export const getReplaceProductImagesMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof replaceProductImages>>, TError,ReplaceProductImagesMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof replaceProductImages>>, TError,ReplaceProductImagesMutationVariables, TContext> => {

const mutationKey = getReplaceProductImagesMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof replaceProductImages>>, ReplaceProductImagesMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  replaceProductImages(id,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type ReplaceProductImagesMutationResult = NonNullable<Awaited<ReturnType<typeof replaceProductImages>>>
    export type ReplaceProductImagesMutationBody = AdminProductImagesRequest
    export type ReplaceProductImagesMutationError = ErrorType<ProblemDetail>
    export type ReplaceProductImagesMutationVariables = {id: string;data: AdminProductImagesRequest}

    /**
 * Sustituye la galería completa (0 a 10 imágenes, en el orden enviado; `[]` la vacía). Cada `url` debe ser https y cada `altText` no vacío, de hasta 300 caracteres (400 por campo). Devuelve la galería guardada; la ficha pública la sirve en `images`.
 * @summary Reemplazar la galería de imágenes de un producto
 */
export const useReplaceProductImages = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof replaceProductImages>>, TError,ReplaceProductImagesMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof replaceProductImages>>,
        TError,
        ReplaceProductImagesMutationVariables,
        TContext
      > => {
      return useMutation(getReplaceProductImagesMutationOptions(options), queryClient);
    }
    export const getAdminChangeProductStatusUrl = (id: string,) => {




  return `/api/v1/admin/products/${id}/status`
}

/**
 * @summary Cambiar el estado de publicación de un producto
 */
export const adminChangeProductStatus = async (id: string,
    adminProductStatusRequest: AdminProductStatusRequest, options?: Parameters<typeof httpClient>[1]): Promise<AdminProductDetailResponse> => {

  return httpClient<AdminProductDetailResponse>(getAdminChangeProductStatusUrl(id),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(adminProductStatusRequest)
  }
);}





export const getAdminChangeProductStatusMutationKey = () => ['adminChangeProductStatus'] as const;

export const getAdminChangeProductStatusMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminChangeProductStatus>>, TError,AdminChangeProductStatusMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof adminChangeProductStatus>>, TError,AdminChangeProductStatusMutationVariables, TContext> => {

const mutationKey = getAdminChangeProductStatusMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof adminChangeProductStatus>>, AdminChangeProductStatusMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  adminChangeProductStatus(id,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AdminChangeProductStatusMutationResult = NonNullable<Awaited<ReturnType<typeof adminChangeProductStatus>>>
    export type AdminChangeProductStatusMutationBody = AdminProductStatusRequest
    export type AdminChangeProductStatusMutationError = ErrorType<ProblemDetail>
    export type AdminChangeProductStatusMutationVariables = {id: string;data: AdminProductStatusRequest}

    /** @summary Cambiar el estado de publicación de un producto */
export const useAdminChangeProductStatus = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminChangeProductStatus>>, TError,AdminChangeProductStatusMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof adminChangeProductStatus>>,
        TError,
        AdminChangeProductStatusMutationVariables,
        TContext
      > => {
      return useMutation(getAdminChangeProductStatusMutationOptions(options), queryClient);
    }
