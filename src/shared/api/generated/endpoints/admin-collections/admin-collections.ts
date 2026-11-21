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
  AdminCollectionDetailResponse,
  AdminCollectionPositionRequest,
  AdminCollectionProductResponse,
  AdminCollectionProductsRequest,
  AdminCollectionRequest,
  AdminCollectionResponse,
  AdminCollectionStatusRequest,
  ListAdminCollectionsParams,
  PageResponseAdminCollectionResponse,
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

export const getListAdminCollectionsUrl = (params?: ListAdminCollectionsParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/admin/collections?${stringifiedParams}` : `/api/v1/admin/collections`
}

/**
 * Incluye borradores y publicadas, sin su lista de productos. `status` (`DRAFT` o `PUBLISHED`) filtra por estado.
 * @summary Todas las colecciones por posición y slug, con filtro opcional por estado
 */
export const listAdminCollections = async (params?: ListAdminCollectionsParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseAdminCollectionResponse> => {

  return httpClient<PageResponseAdminCollectionResponse>(getListAdminCollectionsUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getListAdminCollectionsQueryKey = (params?: ListAdminCollectionsParams,) => {
    return [
    `/api/v1/admin/collections`, ...(params ? [params] : [])
    ] as const;
    }


export const getListAdminCollectionsQueryOptions = <TData = Awaited<ReturnType<typeof listAdminCollections>>, TError = ErrorType<ProblemDetail>>(params?: ListAdminCollectionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listAdminCollections>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListAdminCollectionsQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listAdminCollections>>> = ({ signal }) => listAdminCollections(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listAdminCollections>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListAdminCollectionsQueryResult = NonNullable<Awaited<ReturnType<typeof listAdminCollections>>>
export type ListAdminCollectionsQueryError = ErrorType<ProblemDetail>


/**
 * Incluye borradores y publicadas, sin su lista de productos. `status` (`DRAFT` o `PUBLISHED`) filtra por estado.
 * @summary Todas las colecciones por posición y slug, con filtro opcional por estado
 */
export function useListAdminCollections<TData = Awaited<ReturnType<typeof listAdminCollections>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  ListAdminCollectionsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listAdminCollections>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listAdminCollections>>,
          TError,
          Awaited<ReturnType<typeof listAdminCollections>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Incluye borradores y publicadas, sin su lista de productos. `status` (`DRAFT` o `PUBLISHED`) filtra por estado.
 * @summary Todas las colecciones por posición y slug, con filtro opcional por estado
 */
export function useListAdminCollections<TData = Awaited<ReturnType<typeof listAdminCollections>>, TError = ErrorType<ProblemDetail>>(
 params?: ListAdminCollectionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listAdminCollections>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listAdminCollections>>,
          TError,
          Awaited<ReturnType<typeof listAdminCollections>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Incluye borradores y publicadas, sin su lista de productos. `status` (`DRAFT` o `PUBLISHED`) filtra por estado.
 * @summary Todas las colecciones por posición y slug, con filtro opcional por estado
 */
export function useListAdminCollections<TData = Awaited<ReturnType<typeof listAdminCollections>>, TError = ErrorType<ProblemDetail>>(
 params?: ListAdminCollectionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listAdminCollections>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Incluye borradores y publicadas, sin su lista de productos. `status` (`DRAFT` o `PUBLISHED`) filtra por estado.
 * @summary Todas las colecciones por posición y slug, con filtro opcional por estado
 */
export function useListAdminCollections<TData = Awaited<ReturnType<typeof listAdminCollections>>, TError = ErrorType<ProblemDetail>>(
 params?: ListAdminCollectionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listAdminCollections>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListAdminCollectionsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getCreateCollectionUrl = () => {




  return `/api/v1/admin/collections`
}

/**
 * Nace en `DRAFT` y sin productos. El `slug` debe ser único (409 `collection-slug-taken`).
 * @summary Crear una colección en borrador
 */
export const createCollection = async (adminCollectionRequest: AdminCollectionRequest, options?: Parameters<typeof httpClient>[1]): Promise<AdminCollectionResponse> => {

  return httpClient<AdminCollectionResponse>(getCreateCollectionUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(adminCollectionRequest)
  }
);}





export const getCreateCollectionMutationKey = () => ['createCollection'] as const;

export const getCreateCollectionMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createCollection>>, TError,CreateCollectionMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof createCollection>>, TError,CreateCollectionMutationVariables, TContext> => {

const mutationKey = getCreateCollectionMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createCollection>>, CreateCollectionMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  createCollection(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type CreateCollectionMutationResult = NonNullable<Awaited<ReturnType<typeof createCollection>>>
    export type CreateCollectionMutationBody = AdminCollectionRequest
    export type CreateCollectionMutationError = ErrorType<ProblemDetail>
    export type CreateCollectionMutationVariables = {data: AdminCollectionRequest}

    /**
 * Nace en `DRAFT` y sin productos. El `slug` debe ser único (409 `collection-slug-taken`).
 * @summary Crear una colección en borrador
 */
export const useCreateCollection = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createCollection>>, TError,CreateCollectionMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createCollection>>,
        TError,
        CreateCollectionMutationVariables,
        TContext
      > => {
      return useMutation(getCreateCollectionMutationOptions(options), queryClient);
    }
    export const getDeleteCollectionUrl = (id: string,) => {




  return `/api/v1/admin/collections/${id}`
}

/**
 * @summary Eliminar una colección y su lista de productos
 */
export const deleteCollection = async (id: string, options?: Parameters<typeof httpClient>[1]): Promise<void> => {

  return httpClient<void>(getDeleteCollectionUrl(id),
  {
    ...options,
    method: 'DELETE'


  }
);}





export const getDeleteCollectionMutationKey = () => ['deleteCollection'] as const;

export const getDeleteCollectionMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteCollection>>, TError,DeleteCollectionMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof deleteCollection>>, TError,DeleteCollectionMutationVariables, TContext> => {

const mutationKey = getDeleteCollectionMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteCollection>>, DeleteCollectionMutationVariables> = (props) => {
          const {id} = props ?? {};

          return  deleteCollection(id,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type DeleteCollectionMutationResult = NonNullable<Awaited<ReturnType<typeof deleteCollection>>>

    export type DeleteCollectionMutationError = ErrorType<ProblemDetail>
    export type DeleteCollectionMutationVariables = {id: string}

    /** @summary Eliminar una colección y su lista de productos */
export const useDeleteCollection = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteCollection>>, TError,DeleteCollectionMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteCollection>>,
        TError,
        DeleteCollectionMutationVariables,
        TContext
      > => {
      return useMutation(getDeleteCollectionMutationOptions(options), queryClient);
    }
    export const getGetAdminCollectionUrl = (id: string,) => {




  return `/api/v1/admin/collections/${id}`
}

/**
 * @summary Colección con todos sus productos, de cualquier estado
 */
export const getAdminCollection = async (id: string, options?: Parameters<typeof httpClient>[1]): Promise<AdminCollectionDetailResponse> => {

  return httpClient<AdminCollectionDetailResponse>(getGetAdminCollectionUrl(id),
  {
    ...options,
    method: 'GET'


  }
);}





export const getGetAdminCollectionQueryKey = (id: string,) => {
    return [
    `/api/v1/admin/collections/${id}`
    ] as const;
    }


export const getGetAdminCollectionQueryOptions = <TData = Awaited<ReturnType<typeof getAdminCollection>>, TError = ErrorType<ProblemDetail>>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminCollection>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetAdminCollectionQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getAdminCollection>>> = ({ signal }) => getAdminCollection(id, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getAdminCollection>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetAdminCollectionQueryResult = NonNullable<Awaited<ReturnType<typeof getAdminCollection>>>
export type GetAdminCollectionQueryError = ErrorType<ProblemDetail>


/** @summary Colección con todos sus productos, de cualquier estado */
export function useGetAdminCollection<TData = Awaited<ReturnType<typeof getAdminCollection>>, TError = ErrorType<ProblemDetail>>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminCollection>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAdminCollection>>,
          TError,
          Awaited<ReturnType<typeof getAdminCollection>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Colección con todos sus productos, de cualquier estado */
export function useGetAdminCollection<TData = Awaited<ReturnType<typeof getAdminCollection>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminCollection>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAdminCollection>>,
          TError,
          Awaited<ReturnType<typeof getAdminCollection>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Colección con todos sus productos, de cualquier estado */
export function useGetAdminCollection<TData = Awaited<ReturnType<typeof getAdminCollection>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminCollection>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Colección con todos sus productos, de cualquier estado */
export function useGetAdminCollection<TData = Awaited<ReturnType<typeof getAdminCollection>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminCollection>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetAdminCollectionQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getUpdateCollectionUrl = (id: string,) => {




  return `/api/v1/admin/collections/${id}`
}

/**
 * Reemplaza slug, título, descripción, imagen y posición; no toca el estado ni los productos.
 * @summary Reemplazar los datos de una colección
 */
export const updateCollection = async (id: string,
    adminCollectionRequest: AdminCollectionRequest, options?: Parameters<typeof httpClient>[1]): Promise<AdminCollectionResponse> => {

  return httpClient<AdminCollectionResponse>(getUpdateCollectionUrl(id),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(adminCollectionRequest)
  }
);}





export const getUpdateCollectionMutationKey = () => ['updateCollection'] as const;

export const getUpdateCollectionMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateCollection>>, TError,UpdateCollectionMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof updateCollection>>, TError,UpdateCollectionMutationVariables, TContext> => {

const mutationKey = getUpdateCollectionMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateCollection>>, UpdateCollectionMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  updateCollection(id,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type UpdateCollectionMutationResult = NonNullable<Awaited<ReturnType<typeof updateCollection>>>
    export type UpdateCollectionMutationBody = AdminCollectionRequest
    export type UpdateCollectionMutationError = ErrorType<ProblemDetail>
    export type UpdateCollectionMutationVariables = {id: string;data: AdminCollectionRequest}

    /**
 * Reemplaza slug, título, descripción, imagen y posición; no toca el estado ni los productos.
 * @summary Reemplazar los datos de una colección
 */
export const useUpdateCollection = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateCollection>>, TError,UpdateCollectionMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateCollection>>,
        TError,
        UpdateCollectionMutationVariables,
        TContext
      > => {
      return useMutation(getUpdateCollectionMutationOptions(options), queryClient);
    }
    export const getMoveCollectionUrl = (id: string,) => {




  return `/api/v1/admin/collections/${id}/position`
}

/**
 * Una sola operación atómica: si otra colección ocupa la posición pedida, esa y las siguientes suben un puesto, de modo que `position` es siempre única. Mover a la posición que ya tiene no cambia nada. Los cambios simultáneos se serializan.
 * @summary Mover una colección a una posición
 */
export const moveCollection = async (id: string,
    adminCollectionPositionRequest: AdminCollectionPositionRequest, options?: Parameters<typeof httpClient>[1]): Promise<AdminCollectionResponse> => {

  return httpClient<AdminCollectionResponse>(getMoveCollectionUrl(id),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(adminCollectionPositionRequest)
  }
);}





export const getMoveCollectionMutationKey = () => ['moveCollection'] as const;

export const getMoveCollectionMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof moveCollection>>, TError,MoveCollectionMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof moveCollection>>, TError,MoveCollectionMutationVariables, TContext> => {

const mutationKey = getMoveCollectionMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof moveCollection>>, MoveCollectionMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  moveCollection(id,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type MoveCollectionMutationResult = NonNullable<Awaited<ReturnType<typeof moveCollection>>>
    export type MoveCollectionMutationBody = AdminCollectionPositionRequest
    export type MoveCollectionMutationError = ErrorType<ProblemDetail>
    export type MoveCollectionMutationVariables = {id: string;data: AdminCollectionPositionRequest}

    /**
 * Una sola operación atómica: si otra colección ocupa la posición pedida, esa y las siguientes suben un puesto, de modo que `position` es siempre única. Mover a la posición que ya tiene no cambia nada. Los cambios simultáneos se serializan.
 * @summary Mover una colección a una posición
 */
export const useMoveCollection = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof moveCollection>>, TError,MoveCollectionMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof moveCollection>>,
        TError,
        MoveCollectionMutationVariables,
        TContext
      > => {
      return useMutation(getMoveCollectionMutationOptions(options), queryClient);
    }
    export const getReplaceCollectionProductsUrl = (id: string,) => {




  return `/api/v1/admin/collections/${id}/products`
}

/**
 * Reemplaza la lista completa: hasta 50 ids, sin repetidos y existentes (400 por campo). Admite productos de cualquier estado; solo los publicados se muestran al público. Devuelve la lista tal como quedó guardada.
 * @summary Reemplazar la lista ordenada de productos
 */
export const replaceCollectionProducts = async (id: string,
    adminCollectionProductsRequest: AdminCollectionProductsRequest, options?: Parameters<typeof httpClient>[1]): Promise<AdminCollectionProductResponse[]> => {

  return httpClient<AdminCollectionProductResponse[]>(getReplaceCollectionProductsUrl(id),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(adminCollectionProductsRequest)
  }
);}





export const getReplaceCollectionProductsMutationKey = () => ['replaceCollectionProducts'] as const;

export const getReplaceCollectionProductsMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof replaceCollectionProducts>>, TError,ReplaceCollectionProductsMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof replaceCollectionProducts>>, TError,ReplaceCollectionProductsMutationVariables, TContext> => {

const mutationKey = getReplaceCollectionProductsMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof replaceCollectionProducts>>, ReplaceCollectionProductsMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  replaceCollectionProducts(id,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type ReplaceCollectionProductsMutationResult = NonNullable<Awaited<ReturnType<typeof replaceCollectionProducts>>>
    export type ReplaceCollectionProductsMutationBody = AdminCollectionProductsRequest
    export type ReplaceCollectionProductsMutationError = ErrorType<ProblemDetail>
    export type ReplaceCollectionProductsMutationVariables = {id: string;data: AdminCollectionProductsRequest}

    /**
 * Reemplaza la lista completa: hasta 50 ids, sin repetidos y existentes (400 por campo). Admite productos de cualquier estado; solo los publicados se muestran al público. Devuelve la lista tal como quedó guardada.
 * @summary Reemplazar la lista ordenada de productos
 */
export const useReplaceCollectionProducts = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof replaceCollectionProducts>>, TError,ReplaceCollectionProductsMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof replaceCollectionProducts>>,
        TError,
        ReplaceCollectionProductsMutationVariables,
        TContext
      > => {
      return useMutation(getReplaceCollectionProductsMutationOptions(options), queryClient);
    }
    export const getUpdateCollectionStatusUrl = (id: string,) => {




  return `/api/v1/admin/collections/${id}/status`
}

/**
 * `PUBLISHED` la hace visible públicamente (409 `collection-without-products` si no tiene productos); `DRAFT` la retira. Repetir el estado actual no cambia nada.
 * @summary Publicar o retirar una colección
 */
export const updateCollectionStatus = async (id: string,
    adminCollectionStatusRequest: AdminCollectionStatusRequest, options?: Parameters<typeof httpClient>[1]): Promise<AdminCollectionResponse> => {

  return httpClient<AdminCollectionResponse>(getUpdateCollectionStatusUrl(id),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(adminCollectionStatusRequest)
  }
);}





export const getUpdateCollectionStatusMutationKey = () => ['updateCollectionStatus'] as const;

export const getUpdateCollectionStatusMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateCollectionStatus>>, TError,UpdateCollectionStatusMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof updateCollectionStatus>>, TError,UpdateCollectionStatusMutationVariables, TContext> => {

const mutationKey = getUpdateCollectionStatusMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateCollectionStatus>>, UpdateCollectionStatusMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  updateCollectionStatus(id,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type UpdateCollectionStatusMutationResult = NonNullable<Awaited<ReturnType<typeof updateCollectionStatus>>>
    export type UpdateCollectionStatusMutationBody = AdminCollectionStatusRequest
    export type UpdateCollectionStatusMutationError = ErrorType<ProblemDetail>
    export type UpdateCollectionStatusMutationVariables = {id: string;data: AdminCollectionStatusRequest}

    /**
 * `PUBLISHED` la hace visible públicamente (409 `collection-without-products` si no tiene productos); `DRAFT` la retira. Repetir el estado actual no cambia nada.
 * @summary Publicar o retirar una colección
 */
export const useUpdateCollectionStatus = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateCollectionStatus>>, TError,UpdateCollectionStatusMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateCollectionStatus>>,
        TError,
        UpdateCollectionStatusMutationVariables,
        TContext
      > => {
      return useMutation(getUpdateCollectionStatusMutationOptions(options), queryClient);
    }
