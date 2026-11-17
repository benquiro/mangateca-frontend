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
  ListProductReviewsParams,
  PageResponsePublicReviewResponse,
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

export const getListProductReviewsUrl = (productId: string,
    params?: ListProductReviewsParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/products/${productId}/reviews?${stringifiedParams}` : `/api/v1/products/${productId}/reviews`
}

/**
 * Devuelve, paginadas, las reseñas visibles de un producto publicado. Es una operación pública: no requiere token ni depende del rol. Cada reseña trae la calificación (1 a 5), el comentario opcional, el nombre visible actual del autor y si proviene de una compra verificada; nunca expone el ID ni el correo del autor. Las reseñas ocultas por moderación no aparecen. El orden por defecto es `createdAt,desc` (las más recientes primero); también admite `rating,desc` y `rating,asc`, y en todos los casos desempata por la más reciente. Si el producto no existe o no está publicado, responde 404.
 * @summary Reseñas visibles de un producto publicado (US2)
 */
export const listProductReviews = async (productId: string,
    params?: ListProductReviewsParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponsePublicReviewResponse> => {

  return httpClient<PageResponsePublicReviewResponse>(getListProductReviewsUrl(productId,params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getListProductReviewsQueryKey = (productId: string,
    params?: ListProductReviewsParams,) => {
    return [
    `/api/v1/products/${productId}/reviews`, ...(params ? [params] : [])
    ] as const;
    }


export const getListProductReviewsQueryOptions = <TData = Awaited<ReturnType<typeof listProductReviews>>, TError = ErrorType<ProblemDetail>>(productId: string,
    params?: ListProductReviewsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listProductReviews>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListProductReviewsQueryKey(productId,params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listProductReviews>>> = ({ signal }) => listProductReviews(productId,params, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: productId !== null && productId !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listProductReviews>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListProductReviewsQueryResult = NonNullable<Awaited<ReturnType<typeof listProductReviews>>>
export type ListProductReviewsQueryError = ErrorType<ProblemDetail>


/**
 * Devuelve, paginadas, las reseñas visibles de un producto publicado. Es una operación pública: no requiere token ni depende del rol. Cada reseña trae la calificación (1 a 5), el comentario opcional, el nombre visible actual del autor y si proviene de una compra verificada; nunca expone el ID ni el correo del autor. Las reseñas ocultas por moderación no aparecen. El orden por defecto es `createdAt,desc` (las más recientes primero); también admite `rating,desc` y `rating,asc`, y en todos los casos desempata por la más reciente. Si el producto no existe o no está publicado, responde 404.
 * @summary Reseñas visibles de un producto publicado (US2)
 */
export function useListProductReviews<TData = Awaited<ReturnType<typeof listProductReviews>>, TError = ErrorType<ProblemDetail>>(
 productId: string,
    params: undefined |  ListProductReviewsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listProductReviews>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listProductReviews>>,
          TError,
          Awaited<ReturnType<typeof listProductReviews>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve, paginadas, las reseñas visibles de un producto publicado. Es una operación pública: no requiere token ni depende del rol. Cada reseña trae la calificación (1 a 5), el comentario opcional, el nombre visible actual del autor y si proviene de una compra verificada; nunca expone el ID ni el correo del autor. Las reseñas ocultas por moderación no aparecen. El orden por defecto es `createdAt,desc` (las más recientes primero); también admite `rating,desc` y `rating,asc`, y en todos los casos desempata por la más reciente. Si el producto no existe o no está publicado, responde 404.
 * @summary Reseñas visibles de un producto publicado (US2)
 */
export function useListProductReviews<TData = Awaited<ReturnType<typeof listProductReviews>>, TError = ErrorType<ProblemDetail>>(
 productId: string,
    params?: ListProductReviewsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listProductReviews>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listProductReviews>>,
          TError,
          Awaited<ReturnType<typeof listProductReviews>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve, paginadas, las reseñas visibles de un producto publicado. Es una operación pública: no requiere token ni depende del rol. Cada reseña trae la calificación (1 a 5), el comentario opcional, el nombre visible actual del autor y si proviene de una compra verificada; nunca expone el ID ni el correo del autor. Las reseñas ocultas por moderación no aparecen. El orden por defecto es `createdAt,desc` (las más recientes primero); también admite `rating,desc` y `rating,asc`, y en todos los casos desempata por la más reciente. Si el producto no existe o no está publicado, responde 404.
 * @summary Reseñas visibles de un producto publicado (US2)
 */
export function useListProductReviews<TData = Awaited<ReturnType<typeof listProductReviews>>, TError = ErrorType<ProblemDetail>>(
 productId: string,
    params?: ListProductReviewsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listProductReviews>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve, paginadas, las reseñas visibles de un producto publicado. Es una operación pública: no requiere token ni depende del rol. Cada reseña trae la calificación (1 a 5), el comentario opcional, el nombre visible actual del autor y si proviene de una compra verificada; nunca expone el ID ni el correo del autor. Las reseñas ocultas por moderación no aparecen. El orden por defecto es `createdAt,desc` (las más recientes primero); también admite `rating,desc` y `rating,asc`, y en todos los casos desempata por la más reciente. Si el producto no existe o no está publicado, responde 404.
 * @summary Reseñas visibles de un producto publicado (US2)
 */
export function useListProductReviews<TData = Awaited<ReturnType<typeof listProductReviews>>, TError = ErrorType<ProblemDetail>>(
 productId: string,
    params?: ListProductReviewsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listProductReviews>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListProductReviewsQueryOptions(productId,params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






