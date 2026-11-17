import {
  faker
} from '@faker-js/faker';

import {
  HttpResponse,
  http
} from 'msw';
import type {
  HttpResponseResolver,
  PathParams,
  RequestHandlerOptions
} from 'msw';

import type {
  ChangePasswordRequest,
  ProfileResponse,
  TokenResponse,
  UpdateProfileRequest
} from '../../model';


export const getGetMyProfileResponseMock = (overrideResponse: Partial<Extract<ProfileResponse, object>> = {}): ProfileResponse => ({displayName: faker.string.alpha({length: {min: 10, max: 20}}), email: faker.internet.email(), id: faker.string.uuid(), phone: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), role: faker.helpers.arrayElement(['CUSTOMER','ADMIN'] as const), ...overrideResponse})

export const getUpdateMyProfileResponseMock = (overrideResponse: Partial<Extract<ProfileResponse, object>> = {}): ProfileResponse => ({displayName: faker.string.alpha({length: {min: 10, max: 20}}), email: faker.internet.email(), id: faker.string.uuid(), phone: faker.helpers.arrayElement([faker.string.alpha({length: {min: 10, max: 20}}), null]), role: faker.helpers.arrayElement(['CUSTOMER','ADMIN'] as const), ...overrideResponse})

export const getChangePasswordResponseMock = (overrideResponse: Partial<Extract<TokenResponse, object>> = {}): TokenResponse => ({access_token: faker.string.alpha({length: {min: 10, max: 20}}), expires_in: faker.number.int(), token_type: faker.helpers.arrayElement(['Bearer'] as const), ...overrideResponse})


export const getGetMyProfileMockHandler = (overrideResponse?: ProfileResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<ProfileResponse> | ProfileResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/users/me', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getGetMyProfileResponseMock(),
      { status: 200
      })
  }, options)
}

export const getUpdateMyProfileMockHandler = (overrideResponse?: ProfileResponse | ((info: Parameters<HttpResponseResolver<PathParams, UpdateProfileRequest>>[0]) => Promise<ProfileResponse> | ProfileResponse), options?: RequestHandlerOptions) => {
  return http.patch<PathParams, UpdateProfileRequest>('*/api/v1/users/me', async (info: Parameters<HttpResponseResolver<PathParams, UpdateProfileRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getUpdateMyProfileResponseMock(),
      { status: 200
      })
  }, options)
}

export const getChangePasswordMockHandler = (overrideResponse?: TokenResponse | ((info: Parameters<HttpResponseResolver<PathParams, ChangePasswordRequest>>[0]) => Promise<TokenResponse> | TokenResponse), options?: RequestHandlerOptions) => {
  return http.put<PathParams, ChangePasswordRequest>('*/api/v1/users/me/password', async (info: Parameters<HttpResponseResolver<PathParams, ChangePasswordRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getChangePasswordResponseMock(),
      { status: 200
      })
  }, options)
}
export const getProfileMock = () => [
  getGetMyProfileMockHandler(),
  getUpdateMyProfileMockHandler(),
  getChangePasswordMockHandler()
]
