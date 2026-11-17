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
  LoginRequest,
  PasswordRecoveryRequest,
  PasswordResetRequest,
  ProblemDetail,
  RegisterRequest,
  TokenResponse,
  UserResponse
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

export const getLoginUrl = () => {




  return `/api/v1/auth/login`
}

/**
 * Operación pública para cuentas `CUSTOMER` y `ADMIN`. Devuelve un token de acceso Bearer de corta duración y entrega el token de renovación solo en la cookie refresh_token. Credenciales incorrectas, correo inexistente, cuenta bloqueada o deshabilitada producen la misma respuesta, para no revelar qué cuentas existen. Tras 5 intentos fallidos desde el mismo origen para un mismo correo se responde 429 con `Retry-After` (15 minutos), incluso con la contraseña correcta; ese límite expira solo. Además, 20 fallos acumulados bloquean la cuenta temporalmente (`temporarilyLocked` en la administración de usuarios) y siguen respondiendo como credenciales inválidas.
 * @summary Iniciar sesión
 */
export const login = async (loginRequest: LoginRequest, options?: Parameters<typeof httpClient>[1]): Promise<TokenResponse> => {

  return httpClient<TokenResponse>(getLoginUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(loginRequest)
  }
);}





export const getLoginMutationKey = () => ['login'] as const;

export const getLoginMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof login>>, TError,LoginMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof login>>, TError,LoginMutationVariables, TContext> => {

const mutationKey = getLoginMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof login>>, LoginMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  login(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type LoginMutationResult = NonNullable<Awaited<ReturnType<typeof login>>>
    export type LoginMutationBody = LoginRequest
    export type LoginMutationError = ErrorType<ProblemDetail>
    export type LoginMutationVariables = {data: LoginRequest}

    /**
 * Operación pública para cuentas `CUSTOMER` y `ADMIN`. Devuelve un token de acceso Bearer de corta duración y entrega el token de renovación solo en la cookie refresh_token. Credenciales incorrectas, correo inexistente, cuenta bloqueada o deshabilitada producen la misma respuesta, para no revelar qué cuentas existen. Tras 5 intentos fallidos desde el mismo origen para un mismo correo se responde 429 con `Retry-After` (15 minutos), incluso con la contraseña correcta; ese límite expira solo. Además, 20 fallos acumulados bloquean la cuenta temporalmente (`temporarilyLocked` en la administración de usuarios) y siguen respondiendo como credenciales inválidas.
 * @summary Iniciar sesión
 */
export const useLogin = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof login>>, TError,LoginMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof login>>,
        TError,
        LoginMutationVariables,
        TContext
      > => {
      return useMutation(getLoginMutationOptions(options), queryClient);
    }
    export const getLogoutUrl = () => {




  return `/api/v1/auth/logout`
}

/**
 * Operación pública e idempotente: responde 204 aunque la cookie esté ausente, sea desconocida o haya expirado. Revoca toda la familia del token de renovación recibido y borra la cookie (Max-Age=0). El token de acceso ya emitido sigue siendo válido hasta que expire.
 * @summary Cerrar sesión
 */
export const logout = async ( options?: Parameters<typeof httpClient>[1]): Promise<void> => {

  return httpClient<void>(getLogoutUrl(),
  {
    ...options,
    method: 'POST'


  }
);}





export const getLogoutMutationKey = () => ['logout'] as const;

export const getLogoutMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof logout>>, TError,void, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof logout>>, TError,void, TContext> => {

const mutationKey = getLogoutMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof logout>>, void> = () => {


          return  logout(requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type LogoutMutationResult = NonNullable<Awaited<ReturnType<typeof logout>>>

    export type LogoutMutationError = ErrorType<ProblemDetail>


    /**
 * Operación pública e idempotente: responde 204 aunque la cookie esté ausente, sea desconocida o haya expirado. Revoca toda la familia del token de renovación recibido y borra la cookie (Max-Age=0). El token de acceso ya emitido sigue siendo válido hasta que expire.
 * @summary Cerrar sesión
 */
export const useLogout = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof logout>>, TError,void, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof logout>>,
        TError,
        void,
        TContext
      > => {
      return useMutation(getLogoutMutationOptions(options), queryClient);
    }
    export const getMeUrl = () => {




  return `/api/v1/auth/me`
}

/**
 * Devuelve la cuenta a la que pertenece el token de acceso (id, correo, nombre y rol). La usan los roles `CUSTOMER` y `ADMIN`, por ejemplo para comprobar que la sesión sigue vigente. Solo lectura: no renueva ni extiende el token.
 * @summary Identidad actual
 */
export const me = async ( options?: Parameters<typeof httpClient>[1]): Promise<UserResponse> => {

  return httpClient<UserResponse>(getMeUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getMeQueryKey = () => {
    return [
    `/api/v1/auth/me`
    ] as const;
    }


export const getMeQueryOptions = <TData = Awaited<ReturnType<typeof me>>, TError = ErrorType<ProblemDetail>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof me>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getMeQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof me>>> = ({ signal }) => me({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof me>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type MeQueryResult = NonNullable<Awaited<ReturnType<typeof me>>>
export type MeQueryError = ErrorType<ProblemDetail>


/**
 * Devuelve la cuenta a la que pertenece el token de acceso (id, correo, nombre y rol). La usan los roles `CUSTOMER` y `ADMIN`, por ejemplo para comprobar que la sesión sigue vigente. Solo lectura: no renueva ni extiende el token.
 * @summary Identidad actual
 */
export function useMe<TData = Awaited<ReturnType<typeof me>>, TError = ErrorType<ProblemDetail>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof me>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof me>>,
          TError,
          Awaited<ReturnType<typeof me>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve la cuenta a la que pertenece el token de acceso (id, correo, nombre y rol). La usan los roles `CUSTOMER` y `ADMIN`, por ejemplo para comprobar que la sesión sigue vigente. Solo lectura: no renueva ni extiende el token.
 * @summary Identidad actual
 */
export function useMe<TData = Awaited<ReturnType<typeof me>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof me>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof me>>,
          TError,
          Awaited<ReturnType<typeof me>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve la cuenta a la que pertenece el token de acceso (id, correo, nombre y rol). La usan los roles `CUSTOMER` y `ADMIN`, por ejemplo para comprobar que la sesión sigue vigente. Solo lectura: no renueva ni extiende el token.
 * @summary Identidad actual
 */
export function useMe<TData = Awaited<ReturnType<typeof me>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof me>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve la cuenta a la que pertenece el token de acceso (id, correo, nombre y rol). La usan los roles `CUSTOMER` y `ADMIN`, por ejemplo para comprobar que la sesión sigue vigente. Solo lectura: no renueva ni extiende el token.
 * @summary Identidad actual
 */
export function useMe<TData = Awaited<ReturnType<typeof me>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof me>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getMeQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getRequestPasswordRecoveryUrl = () => {




  return `/api/v1/auth/password-recovery-requests`
}

/**
 * Operación pública. Si el correo pertenece a una cuenta habilitada se envía un enlace de restablecimiento válido 30 minutos y de un solo uso. La respuesta es siempre la misma, exista o no la cuenta, y no lleva cuerpo. Como máximo 3 enlaces por cuenta y hora; además cuenta contra el límite por origen (429).
 * @summary Solicitar la recuperación de contraseña
 */
export const requestPasswordRecovery = async (passwordRecoveryRequest: PasswordRecoveryRequest, options?: Parameters<typeof httpClient>[1]): Promise<void> => {

  return httpClient<void>(getRequestPasswordRecoveryUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(passwordRecoveryRequest)
  }
);}





export const getRequestPasswordRecoveryMutationKey = () => ['requestPasswordRecovery'] as const;

export const getRequestPasswordRecoveryMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof requestPasswordRecovery>>, TError,RequestPasswordRecoveryMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof requestPasswordRecovery>>, TError,RequestPasswordRecoveryMutationVariables, TContext> => {

const mutationKey = getRequestPasswordRecoveryMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof requestPasswordRecovery>>, RequestPasswordRecoveryMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  requestPasswordRecovery(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type RequestPasswordRecoveryMutationResult = NonNullable<Awaited<ReturnType<typeof requestPasswordRecovery>>>
    export type RequestPasswordRecoveryMutationBody = PasswordRecoveryRequest
    export type RequestPasswordRecoveryMutationError = ErrorType<ProblemDetail>
    export type RequestPasswordRecoveryMutationVariables = {data: PasswordRecoveryRequest}

    /**
 * Operación pública. Si el correo pertenece a una cuenta habilitada se envía un enlace de restablecimiento válido 30 minutos y de un solo uso. La respuesta es siempre la misma, exista o no la cuenta, y no lleva cuerpo. Como máximo 3 enlaces por cuenta y hora; además cuenta contra el límite por origen (429).
 * @summary Solicitar la recuperación de contraseña
 */
export const useRequestPasswordRecovery = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof requestPasswordRecovery>>, TError,RequestPasswordRecoveryMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof requestPasswordRecovery>>,
        TError,
        RequestPasswordRecoveryMutationVariables,
        TContext
      > => {
      return useMutation(getRequestPasswordRecoveryMutationOptions(options), queryClient);
    }
    export const getResetPasswordUrl = () => {




  return `/api/v1/auth/password-resets`
}

/**
 * Operación pública. Con un token vigente fija la contraseña nueva, consume el token, cierra todas las sesiones de la cuenta y envía un aviso de contraseña cambiada. No devuelve tokens ni cookies: hay que iniciar sesión después. Cualquier fallo del token (desconocido, malformado, expirado, usado, invalidado o cuenta bloqueada por un administrador) produce el mismo error `invalid-recovery-token`.
 * @summary Restablecer la contraseña con el token de recuperación
 */
export const resetPassword = async (passwordResetRequest: PasswordResetRequest, options?: Parameters<typeof httpClient>[1]): Promise<void> => {

  return httpClient<void>(getResetPasswordUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(passwordResetRequest)
  }
);}





export const getResetPasswordMutationKey = () => ['resetPassword'] as const;

export const getResetPasswordMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof resetPassword>>, TError,ResetPasswordMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof resetPassword>>, TError,ResetPasswordMutationVariables, TContext> => {

const mutationKey = getResetPasswordMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof resetPassword>>, ResetPasswordMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  resetPassword(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type ResetPasswordMutationResult = NonNullable<Awaited<ReturnType<typeof resetPassword>>>
    export type ResetPasswordMutationBody = PasswordResetRequest
    export type ResetPasswordMutationError = ErrorType<ProblemDetail>
    export type ResetPasswordMutationVariables = {data: PasswordResetRequest}

    /**
 * Operación pública. Con un token vigente fija la contraseña nueva, consume el token, cierra todas las sesiones de la cuenta y envía un aviso de contraseña cambiada. No devuelve tokens ni cookies: hay que iniciar sesión después. Cualquier fallo del token (desconocido, malformado, expirado, usado, invalidado o cuenta bloqueada por un administrador) produce el mismo error `invalid-recovery-token`.
 * @summary Restablecer la contraseña con el token de recuperación
 */
export const useResetPassword = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof resetPassword>>, TError,ResetPasswordMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof resetPassword>>,
        TError,
        ResetPasswordMutationVariables,
        TContext
      > => {
      return useMutation(getResetPasswordMutationOptions(options), queryClient);
    }
    export const getRefreshUrl = () => {




  return `/api/v1/auth/refresh`
}

/**
 * Operación pública que obtiene un nuevo token de acceso a partir de la cookie refresh_token, sin volver a enviar la contraseña. Cada uso invalida el token recibido y entrega uno nuevo en la misma familia. Reutilizar un token ya rotado revoca toda la familia y obliga a iniciar sesión de nuevo, salvo que el reintento llegue dentro de los 15 segundos siguientes a la rotación (peticiones concurrentes del mismo cliente): en esa ventana de gracia no se considera reutilización.
 * @summary Renovar la sesión (rotación del token de renovación)
 */
export const refresh = async ( options?: Parameters<typeof httpClient>[1]): Promise<TokenResponse> => {

  return httpClient<TokenResponse>(getRefreshUrl(),
  {
    ...options,
    method: 'POST'


  }
);}





export const getRefreshMutationKey = () => ['refresh'] as const;

export const getRefreshMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof refresh>>, TError,void, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof refresh>>, TError,void, TContext> => {

const mutationKey = getRefreshMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof refresh>>, void> = () => {


          return  refresh(requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type RefreshMutationResult = NonNullable<Awaited<ReturnType<typeof refresh>>>

    export type RefreshMutationError = ErrorType<ProblemDetail>


    /**
 * Operación pública que obtiene un nuevo token de acceso a partir de la cookie refresh_token, sin volver a enviar la contraseña. Cada uso invalida el token recibido y entrega uno nuevo en la misma familia. Reutilizar un token ya rotado revoca toda la familia y obliga a iniciar sesión de nuevo, salvo que el reintento llegue dentro de los 15 segundos siguientes a la rotación (peticiones concurrentes del mismo cliente): en esa ventana de gracia no se considera reutilización.
 * @summary Renovar la sesión (rotación del token de renovación)
 */
export const useRefresh = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof refresh>>, TError,void, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof refresh>>,
        TError,
        void,
        TContext
      > => {
      return useMutation(getRefreshMutationOptions(options), queryClient);
    }
    export const getRegisterUrl = () => {




  return `/api/v1/auth/register`
}

/**
 * Operación pública que crea una cuenta nueva con rol `CUSTOMER`; no es posible elegir el rol. El correo se compara sin distinguir mayúsculas y debe ser único. Crear la cuenta no inicia sesión: después hay que llamar a `login`.
 * @summary Registrar un cliente (rol CUSTOMER)
 */
export const register = async (registerRequest: RegisterRequest, options?: Parameters<typeof httpClient>[1]): Promise<UserResponse> => {

  return httpClient<UserResponse>(getRegisterUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(registerRequest)
  }
);}





export const getRegisterMutationKey = () => ['register'] as const;

export const getRegisterMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof register>>, TError,RegisterMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof register>>, TError,RegisterMutationVariables, TContext> => {

const mutationKey = getRegisterMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof register>>, RegisterMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  register(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type RegisterMutationResult = NonNullable<Awaited<ReturnType<typeof register>>>
    export type RegisterMutationBody = RegisterRequest
    export type RegisterMutationError = ErrorType<ProblemDetail>
    export type RegisterMutationVariables = {data: RegisterRequest}

    /**
 * Operación pública que crea una cuenta nueva con rol `CUSTOMER`; no es posible elegir el rol. El correo se compara sin distinguir mayúsculas y debe ser único. Crear la cuenta no inicia sesión: después hay que llamar a `login`.
 * @summary Registrar un cliente (rol CUSTOMER)
 */
export const useRegister = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof register>>, TError,RegisterMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof register>>,
        TError,
        RegisterMutationVariables,
        TContext
      > => {
      return useMutation(getRegisterMutationOptions(options), queryClient);
    }
