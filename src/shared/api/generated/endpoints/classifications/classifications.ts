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
  AuthorProfileResponse,
  ListAuthorsParams,
  ListGenresParams,
  ListPublishersParams,
  PageResponseNamedResponse,
  ProblemDetail,
  PublisherProfileResponse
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

export const getListAuthorsUrl = (params?: ListAuthorsParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/authors?${stringifiedParams}` : `/api/v1/authors`
}

/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve los autores que tienen al menos un producto publicado, ordenados alfabéticamente por nombre; cada elemento trae su `id`, que sirve como filtro `authorId` en `listProducts`. `q` (hasta 100 caracteres, sin distinguir mayúsculas ni tildes) limita a los autores cuyo nombre lo contiene. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Autores con al menos un producto publicado, en orden alfabético
 */
export const listAuthors = async (params?: ListAuthorsParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseNamedResponse> => {

  return httpClient<PageResponseNamedResponse>(getListAuthorsUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getListAuthorsQueryKey = (params?: ListAuthorsParams,) => {
    return [
    `/api/v1/authors`, ...(params ? [params] : [])
    ] as const;
    }


export const getListAuthorsQueryOptions = <TData = Awaited<ReturnType<typeof listAuthors>>, TError = ErrorType<ProblemDetail>>(params?: ListAuthorsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listAuthors>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListAuthorsQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listAuthors>>> = ({ signal }) => listAuthors(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listAuthors>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListAuthorsQueryResult = NonNullable<Awaited<ReturnType<typeof listAuthors>>>
export type ListAuthorsQueryError = ErrorType<ProblemDetail>


/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve los autores que tienen al menos un producto publicado, ordenados alfabéticamente por nombre; cada elemento trae su `id`, que sirve como filtro `authorId` en `listProducts`. `q` (hasta 100 caracteres, sin distinguir mayúsculas ni tildes) limita a los autores cuyo nombre lo contiene. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Autores con al menos un producto publicado, en orden alfabético
 */
export function useListAuthors<TData = Awaited<ReturnType<typeof listAuthors>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  ListAuthorsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listAuthors>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listAuthors>>,
          TError,
          Awaited<ReturnType<typeof listAuthors>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve los autores que tienen al menos un producto publicado, ordenados alfabéticamente por nombre; cada elemento trae su `id`, que sirve como filtro `authorId` en `listProducts`. `q` (hasta 100 caracteres, sin distinguir mayúsculas ni tildes) limita a los autores cuyo nombre lo contiene. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Autores con al menos un producto publicado, en orden alfabético
 */
export function useListAuthors<TData = Awaited<ReturnType<typeof listAuthors>>, TError = ErrorType<ProblemDetail>>(
 params?: ListAuthorsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listAuthors>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listAuthors>>,
          TError,
          Awaited<ReturnType<typeof listAuthors>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve los autores que tienen al menos un producto publicado, ordenados alfabéticamente por nombre; cada elemento trae su `id`, que sirve como filtro `authorId` en `listProducts`. `q` (hasta 100 caracteres, sin distinguir mayúsculas ni tildes) limita a los autores cuyo nombre lo contiene. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Autores con al menos un producto publicado, en orden alfabético
 */
export function useListAuthors<TData = Awaited<ReturnType<typeof listAuthors>>, TError = ErrorType<ProblemDetail>>(
 params?: ListAuthorsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listAuthors>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve los autores que tienen al menos un producto publicado, ordenados alfabéticamente por nombre; cada elemento trae su `id`, que sirve como filtro `authorId` en `listProducts`. `q` (hasta 100 caracteres, sin distinguir mayúsculas ni tildes) limita a los autores cuyo nombre lo contiene. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Autores con al menos un producto publicado, en orden alfabético
 */
export function useListAuthors<TData = Awaited<ReturnType<typeof listAuthors>>, TError = ErrorType<ProblemDetail>>(
 params?: ListAuthorsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listAuthors>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListAuthorsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getGetAuthorUrl = (id: string,) => {




  return `/api/v1/authors/${id}`
}

/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve nombre, biografía e imagen (nulas si no se han completado) y el número de títulos publicados; un autor inexistente responde 404.
 * @summary Ficha pública de un autor
 */
export const getAuthor = async (id: string, options?: Parameters<typeof httpClient>[1]): Promise<AuthorProfileResponse> => {

  return httpClient<AuthorProfileResponse>(getGetAuthorUrl(id),
  {
    ...options,
    method: 'GET'


  }
);}





export const getGetAuthorQueryKey = (id: string,) => {
    return [
    `/api/v1/authors/${id}`
    ] as const;
    }


export const getGetAuthorQueryOptions = <TData = Awaited<ReturnType<typeof getAuthor>>, TError = ErrorType<ProblemDetail>>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuthor>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetAuthorQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getAuthor>>> = ({ signal }) => getAuthor(id, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getAuthor>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetAuthorQueryResult = NonNullable<Awaited<ReturnType<typeof getAuthor>>>
export type GetAuthorQueryError = ErrorType<ProblemDetail>


/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve nombre, biografía e imagen (nulas si no se han completado) y el número de títulos publicados; un autor inexistente responde 404.
 * @summary Ficha pública de un autor
 */
export function useGetAuthor<TData = Awaited<ReturnType<typeof getAuthor>>, TError = ErrorType<ProblemDetail>>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuthor>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAuthor>>,
          TError,
          Awaited<ReturnType<typeof getAuthor>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve nombre, biografía e imagen (nulas si no se han completado) y el número de títulos publicados; un autor inexistente responde 404.
 * @summary Ficha pública de un autor
 */
export function useGetAuthor<TData = Awaited<ReturnType<typeof getAuthor>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuthor>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAuthor>>,
          TError,
          Awaited<ReturnType<typeof getAuthor>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve nombre, biografía e imagen (nulas si no se han completado) y el número de títulos publicados; un autor inexistente responde 404.
 * @summary Ficha pública de un autor
 */
export function useGetAuthor<TData = Awaited<ReturnType<typeof getAuthor>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuthor>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve nombre, biografía e imagen (nulas si no se han completado) y el número de títulos publicados; un autor inexistente responde 404.
 * @summary Ficha pública de un autor
 */
export function useGetAuthor<TData = Awaited<ReturnType<typeof getAuthor>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuthor>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetAuthorQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getListGenresUrl = (params?: ListGenresParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/genres?${stringifiedParams}` : `/api/v1/genres`
}

/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve los géneros que tienen al menos un producto publicado, ordenados alfabéticamente por nombre; cada elemento trae su `id`, que sirve como filtro `genreId` en `listProducts`. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Géneros con al menos un producto publicado, en orden alfabético
 */
export const listGenres = async (params?: ListGenresParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseNamedResponse> => {

  return httpClient<PageResponseNamedResponse>(getListGenresUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getListGenresQueryKey = (params?: ListGenresParams,) => {
    return [
    `/api/v1/genres`, ...(params ? [params] : [])
    ] as const;
    }


export const getListGenresQueryOptions = <TData = Awaited<ReturnType<typeof listGenres>>, TError = ErrorType<ProblemDetail>>(params?: ListGenresParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listGenres>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListGenresQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listGenres>>> = ({ signal }) => listGenres(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listGenres>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListGenresQueryResult = NonNullable<Awaited<ReturnType<typeof listGenres>>>
export type ListGenresQueryError = ErrorType<ProblemDetail>


/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve los géneros que tienen al menos un producto publicado, ordenados alfabéticamente por nombre; cada elemento trae su `id`, que sirve como filtro `genreId` en `listProducts`. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Géneros con al menos un producto publicado, en orden alfabético
 */
export function useListGenres<TData = Awaited<ReturnType<typeof listGenres>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  ListGenresParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listGenres>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listGenres>>,
          TError,
          Awaited<ReturnType<typeof listGenres>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve los géneros que tienen al menos un producto publicado, ordenados alfabéticamente por nombre; cada elemento trae su `id`, que sirve como filtro `genreId` en `listProducts`. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Géneros con al menos un producto publicado, en orden alfabético
 */
export function useListGenres<TData = Awaited<ReturnType<typeof listGenres>>, TError = ErrorType<ProblemDetail>>(
 params?: ListGenresParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listGenres>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listGenres>>,
          TError,
          Awaited<ReturnType<typeof listGenres>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve los géneros que tienen al menos un producto publicado, ordenados alfabéticamente por nombre; cada elemento trae su `id`, que sirve como filtro `genreId` en `listProducts`. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Géneros con al menos un producto publicado, en orden alfabético
 */
export function useListGenres<TData = Awaited<ReturnType<typeof listGenres>>, TError = ErrorType<ProblemDetail>>(
 params?: ListGenresParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listGenres>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve los géneros que tienen al menos un producto publicado, ordenados alfabéticamente por nombre; cada elemento trae su `id`, que sirve como filtro `genreId` en `listProducts`. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Géneros con al menos un producto publicado, en orden alfabético
 */
export function useListGenres<TData = Awaited<ReturnType<typeof listGenres>>, TError = ErrorType<ProblemDetail>>(
 params?: ListGenresParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listGenres>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListGenresQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getListPublishersUrl = (params?: ListPublishersParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/publishers?${stringifiedParams}` : `/api/v1/publishers`
}

/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve las editoriales que tienen al menos un producto publicado, ordenadas alfabéticamente por nombre; cada elemento trae su `id`, que sirve como filtro `publisherId` en `listProducts`. `q` (hasta 100 caracteres, sin distinguir mayúsculas ni tildes) limita a las editoriales cuyo nombre lo contiene. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Editoriales con al menos un producto publicado, en orden alfabético
 */
export const listPublishers = async (params?: ListPublishersParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseNamedResponse> => {

  return httpClient<PageResponseNamedResponse>(getListPublishersUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getListPublishersQueryKey = (params?: ListPublishersParams,) => {
    return [
    `/api/v1/publishers`, ...(params ? [params] : [])
    ] as const;
    }


export const getListPublishersQueryOptions = <TData = Awaited<ReturnType<typeof listPublishers>>, TError = ErrorType<ProblemDetail>>(params?: ListPublishersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listPublishers>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListPublishersQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listPublishers>>> = ({ signal }) => listPublishers(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listPublishers>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListPublishersQueryResult = NonNullable<Awaited<ReturnType<typeof listPublishers>>>
export type ListPublishersQueryError = ErrorType<ProblemDetail>


/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve las editoriales que tienen al menos un producto publicado, ordenadas alfabéticamente por nombre; cada elemento trae su `id`, que sirve como filtro `publisherId` en `listProducts`. `q` (hasta 100 caracteres, sin distinguir mayúsculas ni tildes) limita a las editoriales cuyo nombre lo contiene. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Editoriales con al menos un producto publicado, en orden alfabético
 */
export function useListPublishers<TData = Awaited<ReturnType<typeof listPublishers>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  ListPublishersParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listPublishers>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listPublishers>>,
          TError,
          Awaited<ReturnType<typeof listPublishers>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve las editoriales que tienen al menos un producto publicado, ordenadas alfabéticamente por nombre; cada elemento trae su `id`, que sirve como filtro `publisherId` en `listProducts`. `q` (hasta 100 caracteres, sin distinguir mayúsculas ni tildes) limita a las editoriales cuyo nombre lo contiene. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Editoriales con al menos un producto publicado, en orden alfabético
 */
export function useListPublishers<TData = Awaited<ReturnType<typeof listPublishers>>, TError = ErrorType<ProblemDetail>>(
 params?: ListPublishersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listPublishers>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listPublishers>>,
          TError,
          Awaited<ReturnType<typeof listPublishers>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve las editoriales que tienen al menos un producto publicado, ordenadas alfabéticamente por nombre; cada elemento trae su `id`, que sirve como filtro `publisherId` en `listProducts`. `q` (hasta 100 caracteres, sin distinguir mayúsculas ni tildes) limita a las editoriales cuyo nombre lo contiene. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Editoriales con al menos un producto publicado, en orden alfabético
 */
export function useListPublishers<TData = Awaited<ReturnType<typeof listPublishers>>, TError = ErrorType<ProblemDetail>>(
 params?: ListPublishersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listPublishers>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve las editoriales que tienen al menos un producto publicado, ordenadas alfabéticamente por nombre; cada elemento trae su `id`, que sirve como filtro `publisherId` en `listProducts`. `q` (hasta 100 caracteres, sin distinguir mayúsculas ni tildes) limita a las editoriales cuyo nombre lo contiene. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Editoriales con al menos un producto publicado, en orden alfabético
 */
export function useListPublishers<TData = Awaited<ReturnType<typeof listPublishers>>, TError = ErrorType<ProblemDetail>>(
 params?: ListPublishersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listPublishers>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListPublishersQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getGetPublisherUrl = (id: string,) => {




  return `/api/v1/publishers/${id}`
}

/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve nombre, descripción e imagen (nulas si no se han completado) y el número de títulos publicados; una editorial inexistente responde 404.
 * @summary Ficha pública de una editorial
 */
export const getPublisher = async (id: string, options?: Parameters<typeof httpClient>[1]): Promise<PublisherProfileResponse> => {

  return httpClient<PublisherProfileResponse>(getGetPublisherUrl(id),
  {
    ...options,
    method: 'GET'


  }
);}





export const getGetPublisherQueryKey = (id: string,) => {
    return [
    `/api/v1/publishers/${id}`
    ] as const;
    }


export const getGetPublisherQueryOptions = <TData = Awaited<ReturnType<typeof getPublisher>>, TError = ErrorType<ProblemDetail>>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublisher>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetPublisherQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getPublisher>>> = ({ signal }) => getPublisher(id, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getPublisher>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetPublisherQueryResult = NonNullable<Awaited<ReturnType<typeof getPublisher>>>
export type GetPublisherQueryError = ErrorType<ProblemDetail>


/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve nombre, descripción e imagen (nulas si no se han completado) y el número de títulos publicados; una editorial inexistente responde 404.
 * @summary Ficha pública de una editorial
 */
export function useGetPublisher<TData = Awaited<ReturnType<typeof getPublisher>>, TError = ErrorType<ProblemDetail>>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublisher>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPublisher>>,
          TError,
          Awaited<ReturnType<typeof getPublisher>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve nombre, descripción e imagen (nulas si no se han completado) y el número de títulos publicados; una editorial inexistente responde 404.
 * @summary Ficha pública de una editorial
 */
export function useGetPublisher<TData = Awaited<ReturnType<typeof getPublisher>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublisher>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPublisher>>,
          TError,
          Awaited<ReturnType<typeof getPublisher>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve nombre, descripción e imagen (nulas si no se han completado) y el número de títulos publicados; una editorial inexistente responde 404.
 * @summary Ficha pública de una editorial
 */
export function useGetPublisher<TData = Awaited<ReturnType<typeof getPublisher>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublisher>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve nombre, descripción e imagen (nulas si no se han completado) y el número de títulos publicados; una editorial inexistente responde 404.
 * @summary Ficha pública de una editorial
 */
export function useGetPublisher<TData = Awaited<ReturnType<typeof getPublisher>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublisher>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetPublisherQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






