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
  AdminListReviewsParams,
  AdminReviewResponse,
  PageResponseAdminReviewResponse,
  ProblemDetail,
  ReviewStatusRequest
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

export const getAdminListReviewsUrl = (params?: AdminListReviewsParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/admin/reviews?${stringifiedParams}` : `/api/v1/admin/reviews`
}

/**
 * Filtros opcionales y combinables (todos deben cumplirse): `productId`, `status`, `rating` y `userId` (reseñas de una cuenta). Orden: de la más reciente a la más antigua. Incluye reseñas de productos en cualquier estado y los datos de ocultación vigentes.
 * @summary Listar y filtrar todas las reseñas (US4)
 */
export const adminListReviews = async (params?: AdminListReviewsParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseAdminReviewResponse> => {

  return httpClient<PageResponseAdminReviewResponse>(getAdminListReviewsUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAdminListReviewsQueryKey = (params?: AdminListReviewsParams,) => {
    return [
    `/api/v1/admin/reviews`, ...(params ? [params] : [])
    ] as const;
    }


export const getAdminListReviewsQueryOptions = <TData = Awaited<ReturnType<typeof adminListReviews>>, TError = ErrorType<ProblemDetail>>(params?: AdminListReviewsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListReviews>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminListReviewsQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminListReviews>>> = ({ signal }) => adminListReviews(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminListReviews>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AdminListReviewsQueryResult = NonNullable<Awaited<ReturnType<typeof adminListReviews>>>
export type AdminListReviewsQueryError = ErrorType<ProblemDetail>


/**
 * Filtros opcionales y combinables (todos deben cumplirse): `productId`, `status`, `rating` y `userId` (reseñas de una cuenta). Orden: de la más reciente a la más antigua. Incluye reseñas de productos en cualquier estado y los datos de ocultación vigentes.
 * @summary Listar y filtrar todas las reseñas (US4)
 */
export function useAdminListReviews<TData = Awaited<ReturnType<typeof adminListReviews>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  AdminListReviewsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListReviews>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminListReviews>>,
          TError,
          Awaited<ReturnType<typeof adminListReviews>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Filtros opcionales y combinables (todos deben cumplirse): `productId`, `status`, `rating` y `userId` (reseñas de una cuenta). Orden: de la más reciente a la más antigua. Incluye reseñas de productos en cualquier estado y los datos de ocultación vigentes.
 * @summary Listar y filtrar todas las reseñas (US4)
 */
export function useAdminListReviews<TData = Awaited<ReturnType<typeof adminListReviews>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListReviewsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListReviews>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminListReviews>>,
          TError,
          Awaited<ReturnType<typeof adminListReviews>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Filtros opcionales y combinables (todos deben cumplirse): `productId`, `status`, `rating` y `userId` (reseñas de una cuenta). Orden: de la más reciente a la más antigua. Incluye reseñas de productos en cualquier estado y los datos de ocultación vigentes.
 * @summary Listar y filtrar todas las reseñas (US4)
 */
export function useAdminListReviews<TData = Awaited<ReturnType<typeof adminListReviews>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListReviewsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListReviews>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Filtros opcionales y combinables (todos deben cumplirse): `productId`, `status`, `rating` y `userId` (reseñas de una cuenta). Orden: de la más reciente a la más antigua. Incluye reseñas de productos en cualquier estado y los datos de ocultación vigentes.
 * @summary Listar y filtrar todas las reseñas (US4)
 */
export function useAdminListReviews<TData = Awaited<ReturnType<typeof adminListReviews>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListReviewsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListReviews>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAdminListReviewsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getAdminChangeReviewStatusUrl = (reviewId: string,) => {




  return `/api/v1/admin/reviews/${reviewId}/status`
}

/**
 * HIDDEN exige `reason` (1 a 500 caracteres tras recortar) y registra administrador y fecha; VISIBLE prohíbe `reason` y borra los datos de ocultación. Una transición no permitida desde el estado vigente responde 409 `review-status-conflict` sin cambios. No altera el contenido de la reseña.
 * @summary Ocultar o volver a mostrar una reseña (US4)
 */
export const adminChangeReviewStatus = async (reviewId: string,
    reviewStatusRequest: ReviewStatusRequest, options?: Parameters<typeof httpClient>[1]): Promise<AdminReviewResponse> => {

  return httpClient<AdminReviewResponse>(getAdminChangeReviewStatusUrl(reviewId),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(reviewStatusRequest)
  }
);}





export const getAdminChangeReviewStatusMutationKey = () => ['adminChangeReviewStatus'] as const;

export const getAdminChangeReviewStatusMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminChangeReviewStatus>>, TError,AdminChangeReviewStatusMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof adminChangeReviewStatus>>, TError,AdminChangeReviewStatusMutationVariables, TContext> => {

const mutationKey = getAdminChangeReviewStatusMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof adminChangeReviewStatus>>, AdminChangeReviewStatusMutationVariables> = (props) => {
          const {reviewId,data} = props ?? {};

          return  adminChangeReviewStatus(reviewId,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AdminChangeReviewStatusMutationResult = NonNullable<Awaited<ReturnType<typeof adminChangeReviewStatus>>>
    export type AdminChangeReviewStatusMutationBody = ReviewStatusRequest
    export type AdminChangeReviewStatusMutationError = ErrorType<ProblemDetail>
    export type AdminChangeReviewStatusMutationVariables = {reviewId: string;data: ReviewStatusRequest}

    /**
 * HIDDEN exige `reason` (1 a 500 caracteres tras recortar) y registra administrador y fecha; VISIBLE prohíbe `reason` y borra los datos de ocultación. Una transición no permitida desde el estado vigente responde 409 `review-status-conflict` sin cambios. No altera el contenido de la reseña.
 * @summary Ocultar o volver a mostrar una reseña (US4)
 */
export const useAdminChangeReviewStatus = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminChangeReviewStatus>>, TError,AdminChangeReviewStatusMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof adminChangeReviewStatus>>,
        TError,
        AdminChangeReviewStatusMutationVariables,
        TContext
      > => {
      return useMutation(getAdminChangeReviewStatusMutationOptions(options), queryClient);
    }
