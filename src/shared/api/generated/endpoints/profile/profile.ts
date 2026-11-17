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
  ChangePasswordRequest,
  ProblemDetail,
  ProfileResponse,
  TokenResponse,
  UpdateProfileRequest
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

export const getGetMyProfileUrl = () => {




  return `/api/v1/users/me`
}

/**
 * Devuelve los datos personales de la cuenta autenticada: id, correo, nombre, teléfono (`null` si no tiene) y rol. La usan los roles `CUSTOMER` y `ADMIN`. Solo lectura; nunca incluye la contraseña ni otros datos sensibles.
 * @summary Consultar el perfil propio
 */
export const getMyProfile = async ( options?: Parameters<typeof httpClient>[1]): Promise<ProfileResponse> => {

  return httpClient<ProfileResponse>(getGetMyProfileUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getGetMyProfileQueryKey = () => {
    return [
    `/api/v1/users/me`
    ] as const;
    }


export const getGetMyProfileQueryOptions = <TData = Awaited<ReturnType<typeof getMyProfile>>, TError = ErrorType<ProblemDetail>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyProfile>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetMyProfileQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getMyProfile>>> = ({ signal }) => getMyProfile({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getMyProfile>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetMyProfileQueryResult = NonNullable<Awaited<ReturnType<typeof getMyProfile>>>
export type GetMyProfileQueryError = ErrorType<ProblemDetail>


/**
 * Devuelve los datos personales de la cuenta autenticada: id, correo, nombre, teléfono (`null` si no tiene) y rol. La usan los roles `CUSTOMER` y `ADMIN`. Solo lectura; nunca incluye la contraseña ni otros datos sensibles.
 * @summary Consultar el perfil propio
 */
export function useGetMyProfile<TData = Awaited<ReturnType<typeof getMyProfile>>, TError = ErrorType<ProblemDetail>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyProfile>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getMyProfile>>,
          TError,
          Awaited<ReturnType<typeof getMyProfile>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve los datos personales de la cuenta autenticada: id, correo, nombre, teléfono (`null` si no tiene) y rol. La usan los roles `CUSTOMER` y `ADMIN`. Solo lectura; nunca incluye la contraseña ni otros datos sensibles.
 * @summary Consultar el perfil propio
 */
export function useGetMyProfile<TData = Awaited<ReturnType<typeof getMyProfile>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyProfile>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getMyProfile>>,
          TError,
          Awaited<ReturnType<typeof getMyProfile>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve los datos personales de la cuenta autenticada: id, correo, nombre, teléfono (`null` si no tiene) y rol. La usan los roles `CUSTOMER` y `ADMIN`. Solo lectura; nunca incluye la contraseña ni otros datos sensibles.
 * @summary Consultar el perfil propio
 */
export function useGetMyProfile<TData = Awaited<ReturnType<typeof getMyProfile>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyProfile>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve los datos personales de la cuenta autenticada: id, correo, nombre, teléfono (`null` si no tiene) y rol. La usan los roles `CUSTOMER` y `ADMIN`. Solo lectura; nunca incluye la contraseña ni otros datos sensibles.
 * @summary Consultar el perfil propio
 */
export function useGetMyProfile<TData = Awaited<ReturnType<typeof getMyProfile>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyProfile>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetMyProfileQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getUpdateMyProfileUrl = () => {




  return `/api/v1/users/me`
}

/**
 * Actualiza el nombre y el teléfono de la cuenta autenticada (roles `CUSTOMER` y `ADMIN`). Campo ausente o null se conserva. `phone` vacío elimina el teléfono. Enviar `email`, `role` o `enabled` con cualquier valor no nulo produce 400 sin aplicar cambios. Devuelve el perfil resultante.
 * @summary Actualizar datos personales (parcial)
 */
export const updateMyProfile = async (updateProfileRequest: UpdateProfileRequest, options?: Parameters<typeof httpClient>[1]): Promise<ProfileResponse> => {

  return httpClient<ProfileResponse>(getUpdateMyProfileUrl(),
  {
    ...options,
    method: 'PATCH',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(updateProfileRequest)
  }
);}





export const getUpdateMyProfileMutationKey = () => ['updateMyProfile'] as const;

export const getUpdateMyProfileMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateMyProfile>>, TError,UpdateMyProfileMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof updateMyProfile>>, TError,UpdateMyProfileMutationVariables, TContext> => {

const mutationKey = getUpdateMyProfileMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateMyProfile>>, UpdateMyProfileMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  updateMyProfile(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type UpdateMyProfileMutationResult = NonNullable<Awaited<ReturnType<typeof updateMyProfile>>>
    export type UpdateMyProfileMutationBody = UpdateProfileRequest
    export type UpdateMyProfileMutationError = ErrorType<ProblemDetail>
    export type UpdateMyProfileMutationVariables = {data: UpdateProfileRequest}

    /**
 * Actualiza el nombre y el teléfono de la cuenta autenticada (roles `CUSTOMER` y `ADMIN`). Campo ausente o null se conserva. `phone` vacío elimina el teléfono. Enviar `email`, `role` o `enabled` con cualquier valor no nulo produce 400 sin aplicar cambios. Devuelve el perfil resultante.
 * @summary Actualizar datos personales (parcial)
 */
export const useUpdateMyProfile = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateMyProfile>>, TError,UpdateMyProfileMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateMyProfile>>,
        TError,
        UpdateMyProfileMutationVariables,
        TContext
      > => {
      return useMutation(getUpdateMyProfileMutationOptions(options), queryClient);
    }
    export const getChangePasswordUrl = () => {




  return `/api/v1/users/me/password`
}

/**
 * Cambia la contraseña de la cuenta autenticada (roles `CUSTOMER` y `ADMIN`); exige la contraseña actual y que la nueva sea distinta. Revoca de inmediato todos los tokens de acceso previos y todas las sesiones de renovación del usuario, y devuelve un nuevo token de acceso para la sesión actual sin emitir cookie de renovación. Una contraseña actual incorrecta suma al contador de bloqueo de la cuenta.
 * @summary Cambiar la contraseña
 */
export const changePassword = async (changePasswordRequest: ChangePasswordRequest, options?: Parameters<typeof httpClient>[1]): Promise<TokenResponse> => {

  return httpClient<TokenResponse>(getChangePasswordUrl(),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(changePasswordRequest)
  }
);}





export const getChangePasswordMutationKey = () => ['changePassword'] as const;

export const getChangePasswordMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof changePassword>>, TError,ChangePasswordMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof changePassword>>, TError,ChangePasswordMutationVariables, TContext> => {

const mutationKey = getChangePasswordMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof changePassword>>, ChangePasswordMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  changePassword(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type ChangePasswordMutationResult = NonNullable<Awaited<ReturnType<typeof changePassword>>>
    export type ChangePasswordMutationBody = ChangePasswordRequest
    export type ChangePasswordMutationError = ErrorType<ProblemDetail>
    export type ChangePasswordMutationVariables = {data: ChangePasswordRequest}

    /**
 * Cambia la contraseña de la cuenta autenticada (roles `CUSTOMER` y `ADMIN`); exige la contraseña actual y que la nueva sea distinta. Revoca de inmediato todos los tokens de acceso previos y todas las sesiones de renovación del usuario, y devuelve un nuevo token de acceso para la sesión actual sin emitir cookie de renovación. Una contraseña actual incorrecta suma al contador de bloqueo de la cuenta.
 * @summary Cambiar la contraseña
 */
export const useChangePassword = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof changePassword>>, TError,ChangePasswordMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof changePassword>>,
        TError,
        ChangePasswordMutationVariables,
        TContext
      > => {
      return useMutation(getChangePasswordMutationOptions(options), queryClient);
    }
