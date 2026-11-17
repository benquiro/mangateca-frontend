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
  AdminAuthorProfileRequest,
  AdminClassificationResponse,
  AdminGenreRequest,
  AdminListAuthorsParams,
  AdminListGenresParams,
  AdminListPublishersParams,
  AdminNameRequest,
  AdminPublisherProfileRequest,
  AuthorProfileResponse,
  PageResponseAdminClassificationResponse,
  ProblemDetail,
  PublisherProfileResponse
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

export const getAdminListAuthorsUrl = (params?: AdminListAuthorsParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/admin/authors?${stringifiedParams}` : `/api/v1/admin/authors`
}

/**
 * @summary Todos los autores, en orden alfabético (nombre, id)
 */
export const adminListAuthors = async (params?: AdminListAuthorsParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseAdminClassificationResponse> => {

  return httpClient<PageResponseAdminClassificationResponse>(getAdminListAuthorsUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAdminListAuthorsQueryKey = (params?: AdminListAuthorsParams,) => {
    return [
    `/api/v1/admin/authors`, ...(params ? [params] : [])
    ] as const;
    }


export const getAdminListAuthorsQueryOptions = <TData = Awaited<ReturnType<typeof adminListAuthors>>, TError = ErrorType<ProblemDetail>>(params?: AdminListAuthorsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListAuthors>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminListAuthorsQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminListAuthors>>> = ({ signal }) => adminListAuthors(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminListAuthors>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AdminListAuthorsQueryResult = NonNullable<Awaited<ReturnType<typeof adminListAuthors>>>
export type AdminListAuthorsQueryError = ErrorType<ProblemDetail>


/** @summary Todos los autores, en orden alfabético (nombre, id) */
export function useAdminListAuthors<TData = Awaited<ReturnType<typeof adminListAuthors>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  AdminListAuthorsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListAuthors>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminListAuthors>>,
          TError,
          Awaited<ReturnType<typeof adminListAuthors>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Todos los autores, en orden alfabético (nombre, id) */
export function useAdminListAuthors<TData = Awaited<ReturnType<typeof adminListAuthors>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListAuthorsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListAuthors>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminListAuthors>>,
          TError,
          Awaited<ReturnType<typeof adminListAuthors>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Todos los autores, en orden alfabético (nombre, id) */
export function useAdminListAuthors<TData = Awaited<ReturnType<typeof adminListAuthors>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListAuthorsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListAuthors>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Todos los autores, en orden alfabético (nombre, id) */
export function useAdminListAuthors<TData = Awaited<ReturnType<typeof adminListAuthors>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListAuthorsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListAuthors>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAdminListAuthorsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getAdminCreateAuthorUrl = () => {




  return `/api/v1/admin/authors`
}

/**
 * @summary Crear un autor (el nombre puede repetirse)
 */
export const adminCreateAuthor = async (adminNameRequest: AdminNameRequest, options?: Parameters<typeof httpClient>[1]): Promise<AdminClassificationResponse> => {

  return httpClient<AdminClassificationResponse>(getAdminCreateAuthorUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(adminNameRequest)
  }
);}





export const getAdminCreateAuthorMutationKey = () => ['adminCreateAuthor'] as const;

export const getAdminCreateAuthorMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminCreateAuthor>>, TError,AdminCreateAuthorMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof adminCreateAuthor>>, TError,AdminCreateAuthorMutationVariables, TContext> => {

const mutationKey = getAdminCreateAuthorMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof adminCreateAuthor>>, AdminCreateAuthorMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  adminCreateAuthor(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AdminCreateAuthorMutationResult = NonNullable<Awaited<ReturnType<typeof adminCreateAuthor>>>
    export type AdminCreateAuthorMutationBody = AdminNameRequest
    export type AdminCreateAuthorMutationError = ErrorType<ProblemDetail>
    export type AdminCreateAuthorMutationVariables = {data: AdminNameRequest}

    /** @summary Crear un autor (el nombre puede repetirse) */
export const useAdminCreateAuthor = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminCreateAuthor>>, TError,AdminCreateAuthorMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof adminCreateAuthor>>,
        TError,
        AdminCreateAuthorMutationVariables,
        TContext
      > => {
      return useMutation(getAdminCreateAuthorMutationOptions(options), queryClient);
    }
    export const getAdminDeleteAuthorUrl = (id: string,) => {




  return `/api/v1/admin/authors/${id}`
}

/**
 * @summary Eliminar un autor que ningún producto usa
 */
export const adminDeleteAuthor = async (id: string, options?: Parameters<typeof httpClient>[1]): Promise<void> => {

  return httpClient<void>(getAdminDeleteAuthorUrl(id),
  {
    ...options,
    method: 'DELETE'


  }
);}





export const getAdminDeleteAuthorMutationKey = () => ['adminDeleteAuthor'] as const;

export const getAdminDeleteAuthorMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminDeleteAuthor>>, TError,AdminDeleteAuthorMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof adminDeleteAuthor>>, TError,AdminDeleteAuthorMutationVariables, TContext> => {

const mutationKey = getAdminDeleteAuthorMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof adminDeleteAuthor>>, AdminDeleteAuthorMutationVariables> = (props) => {
          const {id} = props ?? {};

          return  adminDeleteAuthor(id,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AdminDeleteAuthorMutationResult = NonNullable<Awaited<ReturnType<typeof adminDeleteAuthor>>>

    export type AdminDeleteAuthorMutationError = ErrorType<ProblemDetail>
    export type AdminDeleteAuthorMutationVariables = {id: string}

    /** @summary Eliminar un autor que ningún producto usa */
export const useAdminDeleteAuthor = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminDeleteAuthor>>, TError,AdminDeleteAuthorMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof adminDeleteAuthor>>,
        TError,
        AdminDeleteAuthorMutationVariables,
        TContext
      > => {
      return useMutation(getAdminDeleteAuthorMutationOptions(options), queryClient);
    }
    export const getAdminGetAuthorUrl = (id: string,) => {




  return `/api/v1/admin/authors/${id}`
}

/**
 * @summary Detalle de un autor
 */
export const adminGetAuthor = async (id: string, options?: Parameters<typeof httpClient>[1]): Promise<AdminClassificationResponse> => {

  return httpClient<AdminClassificationResponse>(getAdminGetAuthorUrl(id),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAdminGetAuthorQueryKey = (id: string,) => {
    return [
    `/api/v1/admin/authors/${id}`
    ] as const;
    }


export const getAdminGetAuthorQueryOptions = <TData = Awaited<ReturnType<typeof adminGetAuthor>>, TError = ErrorType<ProblemDetail>>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetAuthor>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminGetAuthorQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminGetAuthor>>> = ({ signal }) => adminGetAuthor(id, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminGetAuthor>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AdminGetAuthorQueryResult = NonNullable<Awaited<ReturnType<typeof adminGetAuthor>>>
export type AdminGetAuthorQueryError = ErrorType<ProblemDetail>


/** @summary Detalle de un autor */
export function useAdminGetAuthor<TData = Awaited<ReturnType<typeof adminGetAuthor>>, TError = ErrorType<ProblemDetail>>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetAuthor>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminGetAuthor>>,
          TError,
          Awaited<ReturnType<typeof adminGetAuthor>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Detalle de un autor */
export function useAdminGetAuthor<TData = Awaited<ReturnType<typeof adminGetAuthor>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetAuthor>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminGetAuthor>>,
          TError,
          Awaited<ReturnType<typeof adminGetAuthor>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Detalle de un autor */
export function useAdminGetAuthor<TData = Awaited<ReturnType<typeof adminGetAuthor>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetAuthor>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Detalle de un autor */
export function useAdminGetAuthor<TData = Awaited<ReturnType<typeof adminGetAuthor>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetAuthor>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAdminGetAuthorQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getAdminRenameAuthorUrl = (id: string,) => {




  return `/api/v1/admin/authors/${id}`
}

/**
 * @summary Renombrar un autor
 */
export const adminRenameAuthor = async (id: string,
    adminNameRequest: AdminNameRequest, options?: Parameters<typeof httpClient>[1]): Promise<AdminClassificationResponse> => {

  return httpClient<AdminClassificationResponse>(getAdminRenameAuthorUrl(id),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(adminNameRequest)
  }
);}





export const getAdminRenameAuthorMutationKey = () => ['adminRenameAuthor'] as const;

export const getAdminRenameAuthorMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminRenameAuthor>>, TError,AdminRenameAuthorMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof adminRenameAuthor>>, TError,AdminRenameAuthorMutationVariables, TContext> => {

const mutationKey = getAdminRenameAuthorMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof adminRenameAuthor>>, AdminRenameAuthorMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  adminRenameAuthor(id,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AdminRenameAuthorMutationResult = NonNullable<Awaited<ReturnType<typeof adminRenameAuthor>>>
    export type AdminRenameAuthorMutationBody = AdminNameRequest
    export type AdminRenameAuthorMutationError = ErrorType<ProblemDetail>
    export type AdminRenameAuthorMutationVariables = {id: string;data: AdminNameRequest}

    /** @summary Renombrar un autor */
export const useAdminRenameAuthor = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminRenameAuthor>>, TError,AdminRenameAuthorMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof adminRenameAuthor>>,
        TError,
        AdminRenameAuthorMutationVariables,
        TContext
      > => {
      return useMutation(getAdminRenameAuthorMutationOptions(options), queryClient);
    }
    export const getUpdateAuthorProfileUrl = (id: string,) => {




  return `/api/v1/admin/authors/${id}/profile`
}

/**
 * Reemplaza biografía (hasta 2.000 caracteres) e imagen (https) de la ficha; `null` u omitir un campo lo borra. El nombre no cambia y el `PUT /admin/authors/{id}` de renombrado no toca la ficha.
 * @summary Editar la ficha pública de un autor
 */
export const updateAuthorProfile = async (id: string,
    adminAuthorProfileRequest: AdminAuthorProfileRequest, options?: Parameters<typeof httpClient>[1]): Promise<AuthorProfileResponse> => {

  return httpClient<AuthorProfileResponse>(getUpdateAuthorProfileUrl(id),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(adminAuthorProfileRequest)
  }
);}





export const getUpdateAuthorProfileMutationKey = () => ['updateAuthorProfile'] as const;

export const getUpdateAuthorProfileMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateAuthorProfile>>, TError,UpdateAuthorProfileMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof updateAuthorProfile>>, TError,UpdateAuthorProfileMutationVariables, TContext> => {

const mutationKey = getUpdateAuthorProfileMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateAuthorProfile>>, UpdateAuthorProfileMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  updateAuthorProfile(id,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type UpdateAuthorProfileMutationResult = NonNullable<Awaited<ReturnType<typeof updateAuthorProfile>>>
    export type UpdateAuthorProfileMutationBody = AdminAuthorProfileRequest
    export type UpdateAuthorProfileMutationError = ErrorType<ProblemDetail>
    export type UpdateAuthorProfileMutationVariables = {id: string;data: AdminAuthorProfileRequest}

    /**
 * Reemplaza biografía (hasta 2.000 caracteres) e imagen (https) de la ficha; `null` u omitir un campo lo borra. El nombre no cambia y el `PUT /admin/authors/{id}` de renombrado no toca la ficha.
 * @summary Editar la ficha pública de un autor
 */
export const useUpdateAuthorProfile = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateAuthorProfile>>, TError,UpdateAuthorProfileMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateAuthorProfile>>,
        TError,
        UpdateAuthorProfileMutationVariables,
        TContext
      > => {
      return useMutation(getUpdateAuthorProfileMutationOptions(options), queryClient);
    }
    export const getAdminListGenresUrl = (params?: AdminListGenresParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/admin/genres?${stringifiedParams}` : `/api/v1/admin/genres`
}

/**
 * @summary Todos los géneros, en orden alfabético (nombre, id)
 */
export const adminListGenres = async (params?: AdminListGenresParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseAdminClassificationResponse> => {

  return httpClient<PageResponseAdminClassificationResponse>(getAdminListGenresUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAdminListGenresQueryKey = (params?: AdminListGenresParams,) => {
    return [
    `/api/v1/admin/genres`, ...(params ? [params] : [])
    ] as const;
    }


export const getAdminListGenresQueryOptions = <TData = Awaited<ReturnType<typeof adminListGenres>>, TError = ErrorType<ProblemDetail>>(params?: AdminListGenresParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListGenres>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminListGenresQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminListGenres>>> = ({ signal }) => adminListGenres(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminListGenres>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AdminListGenresQueryResult = NonNullable<Awaited<ReturnType<typeof adminListGenres>>>
export type AdminListGenresQueryError = ErrorType<ProblemDetail>


/** @summary Todos los géneros, en orden alfabético (nombre, id) */
export function useAdminListGenres<TData = Awaited<ReturnType<typeof adminListGenres>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  AdminListGenresParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListGenres>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminListGenres>>,
          TError,
          Awaited<ReturnType<typeof adminListGenres>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Todos los géneros, en orden alfabético (nombre, id) */
export function useAdminListGenres<TData = Awaited<ReturnType<typeof adminListGenres>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListGenresParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListGenres>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminListGenres>>,
          TError,
          Awaited<ReturnType<typeof adminListGenres>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Todos los géneros, en orden alfabético (nombre, id) */
export function useAdminListGenres<TData = Awaited<ReturnType<typeof adminListGenres>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListGenresParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListGenres>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Todos los géneros, en orden alfabético (nombre, id) */
export function useAdminListGenres<TData = Awaited<ReturnType<typeof adminListGenres>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListGenresParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListGenres>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAdminListGenresQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getAdminCreateGenreUrl = () => {




  return `/api/v1/admin/genres`
}

/**
 * @summary Crear un género (nombre único, máx. 100)
 */
export const adminCreateGenre = async (adminGenreRequest: AdminGenreRequest, options?: Parameters<typeof httpClient>[1]): Promise<AdminClassificationResponse> => {

  return httpClient<AdminClassificationResponse>(getAdminCreateGenreUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(adminGenreRequest)
  }
);}





export const getAdminCreateGenreMutationKey = () => ['adminCreateGenre'] as const;

export const getAdminCreateGenreMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminCreateGenre>>, TError,AdminCreateGenreMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof adminCreateGenre>>, TError,AdminCreateGenreMutationVariables, TContext> => {

const mutationKey = getAdminCreateGenreMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof adminCreateGenre>>, AdminCreateGenreMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  adminCreateGenre(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AdminCreateGenreMutationResult = NonNullable<Awaited<ReturnType<typeof adminCreateGenre>>>
    export type AdminCreateGenreMutationBody = AdminGenreRequest
    export type AdminCreateGenreMutationError = ErrorType<ProblemDetail>
    export type AdminCreateGenreMutationVariables = {data: AdminGenreRequest}

    /** @summary Crear un género (nombre único, máx. 100) */
export const useAdminCreateGenre = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminCreateGenre>>, TError,AdminCreateGenreMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof adminCreateGenre>>,
        TError,
        AdminCreateGenreMutationVariables,
        TContext
      > => {
      return useMutation(getAdminCreateGenreMutationOptions(options), queryClient);
    }
    export const getAdminDeleteGenreUrl = (id: string,) => {




  return `/api/v1/admin/genres/${id}`
}

/**
 * @summary Eliminar un género que ningún producto usa
 */
export const adminDeleteGenre = async (id: string, options?: Parameters<typeof httpClient>[1]): Promise<void> => {

  return httpClient<void>(getAdminDeleteGenreUrl(id),
  {
    ...options,
    method: 'DELETE'


  }
);}





export const getAdminDeleteGenreMutationKey = () => ['adminDeleteGenre'] as const;

export const getAdminDeleteGenreMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminDeleteGenre>>, TError,AdminDeleteGenreMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof adminDeleteGenre>>, TError,AdminDeleteGenreMutationVariables, TContext> => {

const mutationKey = getAdminDeleteGenreMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof adminDeleteGenre>>, AdminDeleteGenreMutationVariables> = (props) => {
          const {id} = props ?? {};

          return  adminDeleteGenre(id,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AdminDeleteGenreMutationResult = NonNullable<Awaited<ReturnType<typeof adminDeleteGenre>>>

    export type AdminDeleteGenreMutationError = ErrorType<ProblemDetail>
    export type AdminDeleteGenreMutationVariables = {id: string}

    /** @summary Eliminar un género que ningún producto usa */
export const useAdminDeleteGenre = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminDeleteGenre>>, TError,AdminDeleteGenreMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof adminDeleteGenre>>,
        TError,
        AdminDeleteGenreMutationVariables,
        TContext
      > => {
      return useMutation(getAdminDeleteGenreMutationOptions(options), queryClient);
    }
    export const getAdminGetGenreUrl = (id: string,) => {




  return `/api/v1/admin/genres/${id}`
}

/**
 * @summary Detalle de un género
 */
export const adminGetGenre = async (id: string, options?: Parameters<typeof httpClient>[1]): Promise<AdminClassificationResponse> => {

  return httpClient<AdminClassificationResponse>(getAdminGetGenreUrl(id),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAdminGetGenreQueryKey = (id: string,) => {
    return [
    `/api/v1/admin/genres/${id}`
    ] as const;
    }


export const getAdminGetGenreQueryOptions = <TData = Awaited<ReturnType<typeof adminGetGenre>>, TError = ErrorType<ProblemDetail>>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetGenre>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminGetGenreQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminGetGenre>>> = ({ signal }) => adminGetGenre(id, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminGetGenre>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AdminGetGenreQueryResult = NonNullable<Awaited<ReturnType<typeof adminGetGenre>>>
export type AdminGetGenreQueryError = ErrorType<ProblemDetail>


/** @summary Detalle de un género */
export function useAdminGetGenre<TData = Awaited<ReturnType<typeof adminGetGenre>>, TError = ErrorType<ProblemDetail>>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetGenre>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminGetGenre>>,
          TError,
          Awaited<ReturnType<typeof adminGetGenre>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Detalle de un género */
export function useAdminGetGenre<TData = Awaited<ReturnType<typeof adminGetGenre>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetGenre>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminGetGenre>>,
          TError,
          Awaited<ReturnType<typeof adminGetGenre>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Detalle de un género */
export function useAdminGetGenre<TData = Awaited<ReturnType<typeof adminGetGenre>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetGenre>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Detalle de un género */
export function useAdminGetGenre<TData = Awaited<ReturnType<typeof adminGetGenre>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetGenre>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAdminGetGenreQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getAdminRenameGenreUrl = (id: string,) => {




  return `/api/v1/admin/genres/${id}`
}

/**
 * @summary Renombrar un género
 */
export const adminRenameGenre = async (id: string,
    adminGenreRequest: AdminGenreRequest, options?: Parameters<typeof httpClient>[1]): Promise<AdminClassificationResponse> => {

  return httpClient<AdminClassificationResponse>(getAdminRenameGenreUrl(id),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(adminGenreRequest)
  }
);}





export const getAdminRenameGenreMutationKey = () => ['adminRenameGenre'] as const;

export const getAdminRenameGenreMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminRenameGenre>>, TError,AdminRenameGenreMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof adminRenameGenre>>, TError,AdminRenameGenreMutationVariables, TContext> => {

const mutationKey = getAdminRenameGenreMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof adminRenameGenre>>, AdminRenameGenreMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  adminRenameGenre(id,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AdminRenameGenreMutationResult = NonNullable<Awaited<ReturnType<typeof adminRenameGenre>>>
    export type AdminRenameGenreMutationBody = AdminGenreRequest
    export type AdminRenameGenreMutationError = ErrorType<ProblemDetail>
    export type AdminRenameGenreMutationVariables = {id: string;data: AdminGenreRequest}

    /** @summary Renombrar un género */
export const useAdminRenameGenre = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminRenameGenre>>, TError,AdminRenameGenreMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof adminRenameGenre>>,
        TError,
        AdminRenameGenreMutationVariables,
        TContext
      > => {
      return useMutation(getAdminRenameGenreMutationOptions(options), queryClient);
    }
    export const getAdminListPublishersUrl = (params?: AdminListPublishersParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/admin/publishers?${stringifiedParams}` : `/api/v1/admin/publishers`
}

/**
 * @summary Todas las editoriales, en orden alfabético (nombre, id)
 */
export const adminListPublishers = async (params?: AdminListPublishersParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseAdminClassificationResponse> => {

  return httpClient<PageResponseAdminClassificationResponse>(getAdminListPublishersUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAdminListPublishersQueryKey = (params?: AdminListPublishersParams,) => {
    return [
    `/api/v1/admin/publishers`, ...(params ? [params] : [])
    ] as const;
    }


export const getAdminListPublishersQueryOptions = <TData = Awaited<ReturnType<typeof adminListPublishers>>, TError = ErrorType<ProblemDetail>>(params?: AdminListPublishersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListPublishers>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminListPublishersQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminListPublishers>>> = ({ signal }) => adminListPublishers(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminListPublishers>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AdminListPublishersQueryResult = NonNullable<Awaited<ReturnType<typeof adminListPublishers>>>
export type AdminListPublishersQueryError = ErrorType<ProblemDetail>


/** @summary Todas las editoriales, en orden alfabético (nombre, id) */
export function useAdminListPublishers<TData = Awaited<ReturnType<typeof adminListPublishers>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  AdminListPublishersParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListPublishers>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminListPublishers>>,
          TError,
          Awaited<ReturnType<typeof adminListPublishers>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Todas las editoriales, en orden alfabético (nombre, id) */
export function useAdminListPublishers<TData = Awaited<ReturnType<typeof adminListPublishers>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListPublishersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListPublishers>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminListPublishers>>,
          TError,
          Awaited<ReturnType<typeof adminListPublishers>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Todas las editoriales, en orden alfabético (nombre, id) */
export function useAdminListPublishers<TData = Awaited<ReturnType<typeof adminListPublishers>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListPublishersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListPublishers>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Todas las editoriales, en orden alfabético (nombre, id) */
export function useAdminListPublishers<TData = Awaited<ReturnType<typeof adminListPublishers>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListPublishersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListPublishers>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAdminListPublishersQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getAdminCreatePublisherUrl = () => {




  return `/api/v1/admin/publishers`
}

/**
 * @summary Crear una editorial (nombre único)
 */
export const adminCreatePublisher = async (adminNameRequest: AdminNameRequest, options?: Parameters<typeof httpClient>[1]): Promise<AdminClassificationResponse> => {

  return httpClient<AdminClassificationResponse>(getAdminCreatePublisherUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(adminNameRequest)
  }
);}





export const getAdminCreatePublisherMutationKey = () => ['adminCreatePublisher'] as const;

export const getAdminCreatePublisherMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminCreatePublisher>>, TError,AdminCreatePublisherMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof adminCreatePublisher>>, TError,AdminCreatePublisherMutationVariables, TContext> => {

const mutationKey = getAdminCreatePublisherMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof adminCreatePublisher>>, AdminCreatePublisherMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  adminCreatePublisher(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AdminCreatePublisherMutationResult = NonNullable<Awaited<ReturnType<typeof adminCreatePublisher>>>
    export type AdminCreatePublisherMutationBody = AdminNameRequest
    export type AdminCreatePublisherMutationError = ErrorType<ProblemDetail>
    export type AdminCreatePublisherMutationVariables = {data: AdminNameRequest}

    /** @summary Crear una editorial (nombre único) */
export const useAdminCreatePublisher = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminCreatePublisher>>, TError,AdminCreatePublisherMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof adminCreatePublisher>>,
        TError,
        AdminCreatePublisherMutationVariables,
        TContext
      > => {
      return useMutation(getAdminCreatePublisherMutationOptions(options), queryClient);
    }
    export const getAdminDeletePublisherUrl = (id: string,) => {




  return `/api/v1/admin/publishers/${id}`
}

/**
 * @summary Eliminar una editorial que ningún producto usa
 */
export const adminDeletePublisher = async (id: string, options?: Parameters<typeof httpClient>[1]): Promise<void> => {

  return httpClient<void>(getAdminDeletePublisherUrl(id),
  {
    ...options,
    method: 'DELETE'


  }
);}





export const getAdminDeletePublisherMutationKey = () => ['adminDeletePublisher'] as const;

export const getAdminDeletePublisherMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminDeletePublisher>>, TError,AdminDeletePublisherMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof adminDeletePublisher>>, TError,AdminDeletePublisherMutationVariables, TContext> => {

const mutationKey = getAdminDeletePublisherMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof adminDeletePublisher>>, AdminDeletePublisherMutationVariables> = (props) => {
          const {id} = props ?? {};

          return  adminDeletePublisher(id,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AdminDeletePublisherMutationResult = NonNullable<Awaited<ReturnType<typeof adminDeletePublisher>>>

    export type AdminDeletePublisherMutationError = ErrorType<ProblemDetail>
    export type AdminDeletePublisherMutationVariables = {id: string}

    /** @summary Eliminar una editorial que ningún producto usa */
export const useAdminDeletePublisher = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminDeletePublisher>>, TError,AdminDeletePublisherMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof adminDeletePublisher>>,
        TError,
        AdminDeletePublisherMutationVariables,
        TContext
      > => {
      return useMutation(getAdminDeletePublisherMutationOptions(options), queryClient);
    }
    export const getAdminGetPublisherUrl = (id: string,) => {




  return `/api/v1/admin/publishers/${id}`
}

/**
 * @summary Detalle de una editorial
 */
export const adminGetPublisher = async (id: string, options?: Parameters<typeof httpClient>[1]): Promise<AdminClassificationResponse> => {

  return httpClient<AdminClassificationResponse>(getAdminGetPublisherUrl(id),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAdminGetPublisherQueryKey = (id: string,) => {
    return [
    `/api/v1/admin/publishers/${id}`
    ] as const;
    }


export const getAdminGetPublisherQueryOptions = <TData = Awaited<ReturnType<typeof adminGetPublisher>>, TError = ErrorType<ProblemDetail>>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetPublisher>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminGetPublisherQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminGetPublisher>>> = ({ signal }) => adminGetPublisher(id, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminGetPublisher>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AdminGetPublisherQueryResult = NonNullable<Awaited<ReturnType<typeof adminGetPublisher>>>
export type AdminGetPublisherQueryError = ErrorType<ProblemDetail>


/** @summary Detalle de una editorial */
export function useAdminGetPublisher<TData = Awaited<ReturnType<typeof adminGetPublisher>>, TError = ErrorType<ProblemDetail>>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetPublisher>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminGetPublisher>>,
          TError,
          Awaited<ReturnType<typeof adminGetPublisher>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Detalle de una editorial */
export function useAdminGetPublisher<TData = Awaited<ReturnType<typeof adminGetPublisher>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetPublisher>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminGetPublisher>>,
          TError,
          Awaited<ReturnType<typeof adminGetPublisher>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Detalle de una editorial */
export function useAdminGetPublisher<TData = Awaited<ReturnType<typeof adminGetPublisher>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetPublisher>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Detalle de una editorial */
export function useAdminGetPublisher<TData = Awaited<ReturnType<typeof adminGetPublisher>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetPublisher>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAdminGetPublisherQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getAdminRenamePublisherUrl = (id: string,) => {




  return `/api/v1/admin/publishers/${id}`
}

/**
 * @summary Renombrar una editorial
 */
export const adminRenamePublisher = async (id: string,
    adminNameRequest: AdminNameRequest, options?: Parameters<typeof httpClient>[1]): Promise<AdminClassificationResponse> => {

  return httpClient<AdminClassificationResponse>(getAdminRenamePublisherUrl(id),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(adminNameRequest)
  }
);}





export const getAdminRenamePublisherMutationKey = () => ['adminRenamePublisher'] as const;

export const getAdminRenamePublisherMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminRenamePublisher>>, TError,AdminRenamePublisherMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof adminRenamePublisher>>, TError,AdminRenamePublisherMutationVariables, TContext> => {

const mutationKey = getAdminRenamePublisherMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof adminRenamePublisher>>, AdminRenamePublisherMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  adminRenamePublisher(id,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AdminRenamePublisherMutationResult = NonNullable<Awaited<ReturnType<typeof adminRenamePublisher>>>
    export type AdminRenamePublisherMutationBody = AdminNameRequest
    export type AdminRenamePublisherMutationError = ErrorType<ProblemDetail>
    export type AdminRenamePublisherMutationVariables = {id: string;data: AdminNameRequest}

    /** @summary Renombrar una editorial */
export const useAdminRenamePublisher = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminRenamePublisher>>, TError,AdminRenamePublisherMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof adminRenamePublisher>>,
        TError,
        AdminRenamePublisherMutationVariables,
        TContext
      > => {
      return useMutation(getAdminRenamePublisherMutationOptions(options), queryClient);
    }
    export const getUpdatePublisherProfileUrl = (id: string,) => {




  return `/api/v1/admin/publishers/${id}/profile`
}

/**
 * Reemplaza descripción (hasta 2.000 caracteres) e imagen (https) de la ficha; `null` u omitir un campo lo borra. El nombre no cambia y el `PUT /admin/publishers/{id}` de renombrado no toca la ficha.
 * @summary Editar la ficha pública de una editorial
 */
export const updatePublisherProfile = async (id: string,
    adminPublisherProfileRequest: AdminPublisherProfileRequest, options?: Parameters<typeof httpClient>[1]): Promise<PublisherProfileResponse> => {

  return httpClient<PublisherProfileResponse>(getUpdatePublisherProfileUrl(id),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(adminPublisherProfileRequest)
  }
);}





export const getUpdatePublisherProfileMutationKey = () => ['updatePublisherProfile'] as const;

export const getUpdatePublisherProfileMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updatePublisherProfile>>, TError,UpdatePublisherProfileMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof updatePublisherProfile>>, TError,UpdatePublisherProfileMutationVariables, TContext> => {

const mutationKey = getUpdatePublisherProfileMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updatePublisherProfile>>, UpdatePublisherProfileMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  updatePublisherProfile(id,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type UpdatePublisherProfileMutationResult = NonNullable<Awaited<ReturnType<typeof updatePublisherProfile>>>
    export type UpdatePublisherProfileMutationBody = AdminPublisherProfileRequest
    export type UpdatePublisherProfileMutationError = ErrorType<ProblemDetail>
    export type UpdatePublisherProfileMutationVariables = {id: string;data: AdminPublisherProfileRequest}

    /**
 * Reemplaza descripción (hasta 2.000 caracteres) e imagen (https) de la ficha; `null` u omitir un campo lo borra. El nombre no cambia y el `PUT /admin/publishers/{id}` de renombrado no toca la ficha.
 * @summary Editar la ficha pública de una editorial
 */
export const useUpdatePublisherProfile = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updatePublisherProfile>>, TError,UpdatePublisherProfileMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updatePublisherProfile>>,
        TError,
        UpdatePublisherProfileMutationVariables,
        TContext
      > => {
      return useMutation(getUpdatePublisherProfileMutationOptions(options), queryClient);
    }
