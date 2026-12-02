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
  AdminListUsersParams,
  AdminUserDetailResponse,
  AdminUserRoleRequest,
  AdminUserStatusRequest,
  AdminUserSummaryResponse,
  PageResponseAdminUserResponse,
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

export const getAdminListUsersUrl = (params?: AdminListUsersParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/admin/users?${stringifiedParams}` : `/api/v1/admin/users`
}

/**
 * Filtros combinables (todos deben cumplirse). Orden: de la más reciente a la más antigua. `q` se recorta; vacío no filtra; busca contenido en correo o nombre visible sin distinguir mayúsculas. `size` mayor que 100 se recorta a 100.
 * @summary Listar y filtrar cuentas (US1)
 */
export const adminListUsers = async (params?: AdminListUsersParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseAdminUserResponse> => {

  return httpClient<PageResponseAdminUserResponse>(getAdminListUsersUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAdminListUsersQueryKey = (params?: AdminListUsersParams,) => {
    return [
    `/api/v1/admin/users`, ...(params ? [params] : [])
    ] as const;
    }


export const getAdminListUsersQueryOptions = <TData = Awaited<ReturnType<typeof adminListUsers>>, TError = ErrorType<ProblemDetail>>(params?: AdminListUsersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListUsers>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminListUsersQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminListUsers>>> = ({ signal }) => adminListUsers(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminListUsers>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AdminListUsersQueryResult = NonNullable<Awaited<ReturnType<typeof adminListUsers>>>
export type AdminListUsersQueryError = ErrorType<ProblemDetail>


/**
 * Filtros combinables (todos deben cumplirse). Orden: de la más reciente a la más antigua. `q` se recorta; vacío no filtra; busca contenido en correo o nombre visible sin distinguir mayúsculas. `size` mayor que 100 se recorta a 100.
 * @summary Listar y filtrar cuentas (US1)
 */
export function useAdminListUsers<TData = Awaited<ReturnType<typeof adminListUsers>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  AdminListUsersParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListUsers>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminListUsers>>,
          TError,
          Awaited<ReturnType<typeof adminListUsers>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Filtros combinables (todos deben cumplirse). Orden: de la más reciente a la más antigua. `q` se recorta; vacío no filtra; busca contenido en correo o nombre visible sin distinguir mayúsculas. `size` mayor que 100 se recorta a 100.
 * @summary Listar y filtrar cuentas (US1)
 */
export function useAdminListUsers<TData = Awaited<ReturnType<typeof adminListUsers>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListUsersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListUsers>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminListUsers>>,
          TError,
          Awaited<ReturnType<typeof adminListUsers>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Filtros combinables (todos deben cumplirse). Orden: de la más reciente a la más antigua. `q` se recorta; vacío no filtra; busca contenido en correo o nombre visible sin distinguir mayúsculas. `size` mayor que 100 se recorta a 100.
 * @summary Listar y filtrar cuentas (US1)
 */
export function useAdminListUsers<TData = Awaited<ReturnType<typeof adminListUsers>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListUsersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListUsers>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Filtros combinables (todos deben cumplirse). Orden: de la más reciente a la más antigua. `q` se recorta; vacío no filtra; busca contenido en correo o nombre visible sin distinguir mayúsculas. `size` mayor que 100 se recorta a 100.
 * @summary Listar y filtrar cuentas (US1)
 */
export function useAdminListUsers<TData = Awaited<ReturnType<typeof adminListUsers>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListUsersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListUsers>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAdminListUsersQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getAdminUsersSummaryUrl = () => {




  return `/api/v1/admin/users/summary`
}

/**
 * Cuenta todas las cuentas y las de rol ADMIN, sin importar su estado.
 * @summary Resumen de cuentas: total y administradoras
 */
export const adminUsersSummary = async ( options?: Parameters<typeof httpClient>[1]): Promise<AdminUserSummaryResponse> => {

  return httpClient<AdminUserSummaryResponse>(getAdminUsersSummaryUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAdminUsersSummaryQueryKey = () => {
    return [
    `/api/v1/admin/users/summary`
    ] as const;
    }


export const getAdminUsersSummaryQueryOptions = <TData = Awaited<ReturnType<typeof adminUsersSummary>>, TError = ErrorType<ProblemDetail>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminUsersSummary>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminUsersSummaryQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminUsersSummary>>> = ({ signal }) => adminUsersSummary({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminUsersSummary>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AdminUsersSummaryQueryResult = NonNullable<Awaited<ReturnType<typeof adminUsersSummary>>>
export type AdminUsersSummaryQueryError = ErrorType<ProblemDetail>


/**
 * Cuenta todas las cuentas y las de rol ADMIN, sin importar su estado.
 * @summary Resumen de cuentas: total y administradoras
 */
export function useAdminUsersSummary<TData = Awaited<ReturnType<typeof adminUsersSummary>>, TError = ErrorType<ProblemDetail>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminUsersSummary>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminUsersSummary>>,
          TError,
          Awaited<ReturnType<typeof adminUsersSummary>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Cuenta todas las cuentas y las de rol ADMIN, sin importar su estado.
 * @summary Resumen de cuentas: total y administradoras
 */
export function useAdminUsersSummary<TData = Awaited<ReturnType<typeof adminUsersSummary>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminUsersSummary>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminUsersSummary>>,
          TError,
          Awaited<ReturnType<typeof adminUsersSummary>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Cuenta todas las cuentas y las de rol ADMIN, sin importar su estado.
 * @summary Resumen de cuentas: total y administradoras
 */
export function useAdminUsersSummary<TData = Awaited<ReturnType<typeof adminUsersSummary>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminUsersSummary>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Cuenta todas las cuentas y las de rol ADMIN, sin importar su estado.
 * @summary Resumen de cuentas: total y administradoras
 */
export function useAdminUsersSummary<TData = Awaited<ReturnType<typeof adminUsersSummary>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminUsersSummary>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAdminUsersSummaryQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getAdminGetUserUrl = (userId: string,) => {




  return `/api/v1/admin/users/${userId}`
}

/**
 * @summary Detalle de una cuenta (US1)
 */
export const adminGetUser = async (userId: string, options?: Parameters<typeof httpClient>[1]): Promise<AdminUserDetailResponse> => {

  return httpClient<AdminUserDetailResponse>(getAdminGetUserUrl(userId),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAdminGetUserQueryKey = (userId: string,) => {
    return [
    `/api/v1/admin/users/${userId}`
    ] as const;
    }


export const getAdminGetUserQueryOptions = <TData = Awaited<ReturnType<typeof adminGetUser>>, TError = ErrorType<ProblemDetail>>(userId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetUser>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminGetUserQueryKey(userId);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminGetUser>>> = ({ signal }) => adminGetUser(userId, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: userId !== null && userId !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminGetUser>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AdminGetUserQueryResult = NonNullable<Awaited<ReturnType<typeof adminGetUser>>>
export type AdminGetUserQueryError = ErrorType<ProblemDetail>


/** @summary Detalle de una cuenta (US1) */
export function useAdminGetUser<TData = Awaited<ReturnType<typeof adminGetUser>>, TError = ErrorType<ProblemDetail>>(
 userId: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetUser>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminGetUser>>,
          TError,
          Awaited<ReturnType<typeof adminGetUser>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Detalle de una cuenta (US1) */
export function useAdminGetUser<TData = Awaited<ReturnType<typeof adminGetUser>>, TError = ErrorType<ProblemDetail>>(
 userId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetUser>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminGetUser>>,
          TError,
          Awaited<ReturnType<typeof adminGetUser>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Detalle de una cuenta (US1) */
export function useAdminGetUser<TData = Awaited<ReturnType<typeof adminGetUser>>, TError = ErrorType<ProblemDetail>>(
 userId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetUser>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Detalle de una cuenta (US1) */
export function useAdminGetUser<TData = Awaited<ReturnType<typeof adminGetUser>>, TError = ErrorType<ProblemDetail>>(
 userId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetUser>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAdminGetUserQueryOptions(userId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getAdminChangeUserRoleUrl = (userId: string,) => {




  return `/api/v1/admin/users/${userId}/role`
}

/**
 * Mismo orden de comprobación que `status`. Un rol distinto del actual se asigna, revoca todas las sesiones de renovación e invalida los tokens de acceso; el nuevo rol rige desde el próximo inicio de sesión. Mismo rol => 200 sin cambios y sesiones conservadas. No altera el estado de bloqueo.
 * @summary Cambiar el rol de una cuenta (US3)
 */
export const adminChangeUserRole = async (userId: string,
    adminUserRoleRequest: AdminUserRoleRequest, options?: Parameters<typeof httpClient>[1]): Promise<AdminUserDetailResponse> => {

  return httpClient<AdminUserDetailResponse>(getAdminChangeUserRoleUrl(userId),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(adminUserRoleRequest)
  }
);}





export const getAdminChangeUserRoleMutationKey = () => ['adminChangeUserRole'] as const;

export const getAdminChangeUserRoleMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminChangeUserRole>>, TError,AdminChangeUserRoleMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof adminChangeUserRole>>, TError,AdminChangeUserRoleMutationVariables, TContext> => {

const mutationKey = getAdminChangeUserRoleMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof adminChangeUserRole>>, AdminChangeUserRoleMutationVariables> = (props) => {
          const {userId,data} = props ?? {};

          return  adminChangeUserRole(userId,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AdminChangeUserRoleMutationResult = NonNullable<Awaited<ReturnType<typeof adminChangeUserRole>>>
    export type AdminChangeUserRoleMutationBody = AdminUserRoleRequest
    export type AdminChangeUserRoleMutationError = ErrorType<ProblemDetail>
    export type AdminChangeUserRoleMutationVariables = {userId: string;data: AdminUserRoleRequest}

    /**
 * Mismo orden de comprobación que `status`. Un rol distinto del actual se asigna, revoca todas las sesiones de renovación e invalida los tokens de acceso; el nuevo rol rige desde el próximo inicio de sesión. Mismo rol => 200 sin cambios y sesiones conservadas. No altera el estado de bloqueo.
 * @summary Cambiar el rol de una cuenta (US3)
 */
export const useAdminChangeUserRole = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminChangeUserRole>>, TError,AdminChangeUserRoleMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof adminChangeUserRole>>,
        TError,
        AdminChangeUserRoleMutationVariables,
        TContext
      > => {
      return useMutation(getAdminChangeUserRoleMutationOptions(options), queryClient);
    }
    export const getAdminChangeUserStatusUrl = (userId: string,) => {




  return `/api/v1/admin/users/${userId}/status`
}

/**
 * Orden de comprobación: cuerpo (400) -> cuenta propia (409 `self-administration`) -> actor aún administrador habilitado (403) -> cuenta (404) -> último administrador habilitado (409 `last-admin`) -> efecto. `BLOCKED` sobre una cuenta habilitada la deshabilita, revoca todas sus sesiones de renovación e invalida sus tokens de acceso. `ENABLED` la habilita y reinicia el contador de fallos y el bloqueo temporal de la cuenta (`temporarilyLocked`); no levanta el límite de intentos del login por origen (429 con `Retry-After`), que expira solo, ni recupera sesiones. Mismo estado => 200 sin cambios.
 * @summary Bloquear o desbloquear una cuenta (US2)
 */
export const adminChangeUserStatus = async (userId: string,
    adminUserStatusRequest: AdminUserStatusRequest, options?: Parameters<typeof httpClient>[1]): Promise<AdminUserDetailResponse> => {

  return httpClient<AdminUserDetailResponse>(getAdminChangeUserStatusUrl(userId),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(adminUserStatusRequest)
  }
);}





export const getAdminChangeUserStatusMutationKey = () => ['adminChangeUserStatus'] as const;

export const getAdminChangeUserStatusMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminChangeUserStatus>>, TError,AdminChangeUserStatusMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof adminChangeUserStatus>>, TError,AdminChangeUserStatusMutationVariables, TContext> => {

const mutationKey = getAdminChangeUserStatusMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof adminChangeUserStatus>>, AdminChangeUserStatusMutationVariables> = (props) => {
          const {userId,data} = props ?? {};

          return  adminChangeUserStatus(userId,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AdminChangeUserStatusMutationResult = NonNullable<Awaited<ReturnType<typeof adminChangeUserStatus>>>
    export type AdminChangeUserStatusMutationBody = AdminUserStatusRequest
    export type AdminChangeUserStatusMutationError = ErrorType<ProblemDetail>
    export type AdminChangeUserStatusMutationVariables = {userId: string;data: AdminUserStatusRequest}

    /**
 * Orden de comprobación: cuerpo (400) -> cuenta propia (409 `self-administration`) -> actor aún administrador habilitado (403) -> cuenta (404) -> último administrador habilitado (409 `last-admin`) -> efecto. `BLOCKED` sobre una cuenta habilitada la deshabilita, revoca todas sus sesiones de renovación e invalida sus tokens de acceso. `ENABLED` la habilita y reinicia el contador de fallos y el bloqueo temporal de la cuenta (`temporarilyLocked`); no levanta el límite de intentos del login por origen (429 con `Retry-After`), que expira solo, ni recupera sesiones. Mismo estado => 200 sin cambios.
 * @summary Bloquear o desbloquear una cuenta (US2)
 */
export const useAdminChangeUserStatus = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminChangeUserStatus>>, TError,AdminChangeUserStatusMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof adminChangeUserStatus>>,
        TError,
        AdminChangeUserStatusMutationVariables,
        TContext
      > => {
      return useMutation(getAdminChangeUserStatusMutationOptions(options), queryClient);
    }
