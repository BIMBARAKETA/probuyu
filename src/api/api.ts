/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

/** AttackRequest */
export interface AttackRequest {
  /** Attacker Zone */
  attacker_zone?: string | null;
}

/** CreateFractionRequest */
export interface CreateFractionRequest {
  /** Name */
  name: string;
}

/** HTTPValidationError */
export interface HTTPValidationError {
  /** Detail */
  detail?: ValidationError[];
}

/** JoinFractionRequest */
export interface JoinFractionRequest {
  /**
   * Fraction Id
   * @format uuid
   */
  fraction_id: string;
}

/** LoginRequest */
export interface LoginRequest {
  /** Init Data */
  init_data: string;
}

/** SetCapitalRequest */
export interface SetCapitalRequest {
  /**
   * Fraction Id
   * @format uuid
   */
  fraction_id: string;
}

/** UpgradeContributeRequest */
export interface UpgradeContributeRequest {
  /** Gold */
  gold: number;
}

/** UpgradeStartRequest */
export type UpgradeStartRequest = object;

/** ValidationError */
export interface ValidationError {
  /** Location */
  loc: (string | number)[];
  /** Message */
  msg: string;
  /** Error Type */
  type: string;
}

export type QueryParamsType = Record<string | number, any>;
export type ResponseFormat = keyof Omit<Body, "body" | "bodyUsed">;

export interface FullRequestParams extends Omit<RequestInit, "body"> {
  /** set parameter to `true` for call `securityWorker` for this request */
  secure?: boolean;
  /** request path */
  path: string;
  /** content type of request body */
  type?: ContentType;
  /** query params */
  query?: QueryParamsType;
  /** format of response (i.e. response.json() -> format: "json") */
  format?: ResponseFormat;
  /** request body */
  body?: unknown;
  /** base url */
  baseUrl?: string;
  /** request cancellation token */
  cancelToken?: CancelToken;
}

export type RequestParams = Omit<
  FullRequestParams,
  "body" | "method" | "query" | "path"
>;

export interface ApiConfig<SecurityDataType = unknown> {
  baseUrl?: string;
  baseApiParams?: Omit<RequestParams, "baseUrl" | "cancelToken" | "signal">;
  securityWorker?: (
    securityData: SecurityDataType | null,
  ) => Promise<RequestParams | void> | RequestParams | void;
  customFetch?: typeof fetch;
}

export interface HttpResponse<D extends unknown, E extends unknown = unknown>
  extends Response {
  data: D;
  error: E;
}

type CancelToken = Symbol | string | number;

export enum ContentType {
  Json = "application/json",
  JsonApi = "application/vnd.api+json",
  FormData = "multipart/form-data",
  UrlEncoded = "application/x-www-form-urlencoded",
  Text = "text/plain",
}

export class HttpClient<SecurityDataType = unknown> {
  public baseUrl: string = "";
  private securityData: SecurityDataType | null = null;
  private securityWorker?: ApiConfig<SecurityDataType>["securityWorker"];
  private abortControllers = new Map<CancelToken, AbortController>();
  private customFetch = (...fetchParams: Parameters<typeof fetch>) =>
    fetch(...fetchParams);

  private baseApiParams: RequestParams = {
    credentials: "same-origin",
    headers: {},
    redirect: "follow",
    referrerPolicy: "no-referrer",
  };

  constructor(apiConfig: ApiConfig<SecurityDataType> = {}) {
    Object.assign(this, apiConfig);
  }

  public setSecurityData = (data: SecurityDataType | null) => {
    this.securityData = data;
  };

  protected encodeQueryParam(key: string, value: any) {
    const encodedKey = encodeURIComponent(key);
    return `${encodedKey}=${encodeURIComponent(typeof value === "number" ? value : `${value}`)}`;
  }

  protected addQueryParam(query: QueryParamsType, key: string) {
    return this.encodeQueryParam(key, query[key]);
  }

  protected addArrayQueryParam(query: QueryParamsType, key: string) {
    const value = query[key];
    return value.map((v: any) => this.encodeQueryParam(key, v)).join("&");
  }

  protected toQueryString(rawQuery?: QueryParamsType): string {
    const query = rawQuery || {};
    const keys = Object.keys(query).filter(
      (key) => "undefined" !== typeof query[key],
    );
    return keys
      .map((key) =>
        Array.isArray(query[key])
          ? this.addArrayQueryParam(query, key)
          : this.addQueryParam(query, key),
      )
      .join("&");
  }

  protected addQueryParams(rawQuery?: QueryParamsType): string {
    const queryString = this.toQueryString(rawQuery);
    return queryString ? `?${queryString}` : "";
  }

  private contentFormatters: Record<ContentType, (input: any) => any> = {
    [ContentType.Json]: (input: any) =>
      input !== null && (typeof input === "object" || typeof input === "string")
        ? JSON.stringify(input)
        : input,
    [ContentType.JsonApi]: (input: any) =>
      input !== null && (typeof input === "object" || typeof input === "string")
        ? JSON.stringify(input)
        : input,
    [ContentType.Text]: (input: any) =>
      input !== null && typeof input !== "string"
        ? JSON.stringify(input)
        : input,
    [ContentType.FormData]: (input: any) => {
      if (input instanceof FormData) {
        return input;
      }

      return Object.keys(input || {}).reduce((formData, key) => {
        const property = input[key];
        formData.append(
          key,
          property instanceof Blob
            ? property
            : typeof property === "object" && property !== null
              ? JSON.stringify(property)
              : `${property}`,
        );
        return formData;
      }, new FormData());
    },
    [ContentType.UrlEncoded]: (input: any) => this.toQueryString(input),
  };

  protected mergeRequestParams(
    params1: RequestParams,
    params2?: RequestParams,
  ): RequestParams {
    return {
      ...this.baseApiParams,
      ...params1,
      ...(params2 || {}),
      headers: {
        ...(this.baseApiParams.headers || {}),
        ...(params1.headers || {}),
        ...((params2 && params2.headers) || {}),
      },
    };
  }

  protected createAbortSignal = (
    cancelToken: CancelToken,
  ): AbortSignal | undefined => {
    if (this.abortControllers.has(cancelToken)) {
      const abortController = this.abortControllers.get(cancelToken);
      if (abortController) {
        return abortController.signal;
      }
      return void 0;
    }

    const abortController = new AbortController();
    this.abortControllers.set(cancelToken, abortController);
    return abortController.signal;
  };

  public abortRequest = (cancelToken: CancelToken) => {
    const abortController = this.abortControllers.get(cancelToken);

    if (abortController) {
      abortController.abort();
      this.abortControllers.delete(cancelToken);
    }
  };

  public request = async <T = any, E = any>({
    body,
    secure,
    path,
    type,
    query,
    format,
    baseUrl,
    cancelToken,
    ...params
  }: FullRequestParams): Promise<HttpResponse<T, E>> => {
    const secureParams =
      ((typeof secure === "boolean" ? secure : this.baseApiParams.secure) &&
        this.securityWorker &&
        (await this.securityWorker(this.securityData))) ||
      {};
    const requestParams = this.mergeRequestParams(params, secureParams);
    const queryString = query && this.toQueryString(query);
    const payloadFormatter = this.contentFormatters[type || ContentType.Json];
    const responseFormat = format || requestParams.format;

    return this.customFetch(
      `${baseUrl || this.baseUrl || ""}${path}${queryString ? `?${queryString}` : ""}`,
      {
        ...requestParams,
        headers: {
          ...(requestParams.headers || {}),
          ...(type && type !== ContentType.FormData
            ? { "Content-Type": type }
            : {}),
        },
        signal:
          (cancelToken
            ? this.createAbortSignal(cancelToken)
            : requestParams.signal) || null,
        body:
          typeof body === "undefined" || body === null
            ? null
            : payloadFormatter(body),
      },
    ).then(async (response) => {
      const r = response.clone() as HttpResponse<T, E>;
      r.data = null as unknown as T;
      r.error = null as unknown as E;

      const data = !responseFormat
        ? r
        : await response[responseFormat]()
            .then((data) => {
              if (r.ok) {
                r.data = data;
              } else {
                r.error = data;
              }
              return r;
            })
            .catch((e) => {
              r.error = e;
              return r;
            });

      if (cancelToken) {
        this.abortControllers.delete(cancelToken);
      }

      if (!response.ok) throw data;
      return data;
    });
  };
}

/**
 * @title FastAPI
 * @version 0.1.0
 */
export class Api<
  SecurityDataType extends unknown,
> extends HttpClient<SecurityDataType> {
  api = {
    /**
     * No description
     *
     * @tags Auth
     * @name LoginApiAuthLoginPost
     * @summary Login
     * @request POST:/api/auth/login
     */
    loginApiAuthLoginPost: (data: LoginRequest, params: RequestParams = {}) =>
      this.request<any, HTTPValidationError>({
        path: `/api/auth/login`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Game
     * @name GetMapApiGameMapGet
     * @summary Get Map
     * @request GET:/api/game/map
     * @secure
     */
    getMapApiGameMapGet: (params: RequestParams = {}) =>
      this.request<any, any>({
        path: `/api/game/map`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Game, TEST
     * @name InitMapApiGameMapInitPost
     * @summary Init Map
     * @request POST:/api/game/map/init
     */
    initMapApiGameMapInitPost: (params: RequestParams = {}) =>
      this.request<any, any>({
        path: `/api/game/map/init`,
        method: "POST",
        format: "json",
        ...params,
      }),

    /**
     * @description Clear all tiles from the map and all upgrade contributions.
     *
     * @tags Game, TEST
     * @name ClearMapApiGameMapClearDelete
     * @summary Clear Map
     * @request DELETE:/api/game/map/clear
     */
    clearMapApiGameMapClearDelete: (params: RequestParams = {}) =>
      this.request<any, any>({
        path: `/api/game/map/clear`,
        method: "DELETE",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Game
     * @name GetTileApiGameTileTileIdGet
     * @summary Get Tile
     * @request GET:/api/game/tile/{tile_id}
     * @secure
     */
    getTileApiGameTileTileIdGet: (tileId: string, params: RequestParams = {}) =>
      this.request<any, HTTPValidationError>({
        path: `/api/game/tile/${tileId}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Game
     * @name AttackTileApiGameTileTileIdAttackPost
     * @summary Attack Tile
     * @request POST:/api/game/tile/{tile_id}/attack
     * @secure
     */
    attackTileApiGameTileTileIdAttackPost: (
      tileId: string,
      data: AttackRequest,
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationError>({
        path: `/api/game/tile/${tileId}/attack`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Game
     * @name StartUpgradeApiGameTileTileIdUpgradeStartPost
     * @summary Start Upgrade
     * @request POST:/api/game/tile/{tile_id}/upgrade/start
     * @secure
     */
    startUpgradeApiGameTileTileIdUpgradeStartPost: (
      tileId: string,
      data: UpgradeStartRequest | null,
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationError>({
        path: `/api/game/tile/${tileId}/upgrade/start`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Game
     * @name ContributeUpgradeApiGameTileTileIdUpgradeContributePost
     * @summary Contribute Upgrade
     * @request POST:/api/game/tile/{tile_id}/upgrade/contribute
     * @secure
     */
    contributeUpgradeApiGameTileTileIdUpgradeContributePost: (
      tileId: string,
      data: UpgradeContributeRequest,
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationError>({
        path: `/api/game/tile/${tileId}/upgrade/contribute`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Game
     * @name SetCapitalApiGameTileTileIdSetCapitalPost
     * @summary Set Capital
     * @request POST:/api/game/tile/{tile_id}/set-capital
     * @secure
     */
    setCapitalApiGameTileTileIdSetCapitalPost: (
      tileId: string,
      data: SetCapitalRequest,
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationError>({
        path: `/api/game/tile/${tileId}/set-capital`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Game
     * @name FinalizeUpgradeApiGameTileTileIdUpgradeFinalizePost
     * @summary Finalize Upgrade
     * @request POST:/api/game/tile/{tile_id}/upgrade/finalize
     * @secure
     */
    finalizeUpgradeApiGameTileTileIdUpgradeFinalizePost: (
      tileId: string,
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationError>({
        path: `/api/game/tile/${tileId}/upgrade/finalize`,
        method: "POST",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Game
     * @name UpgradeStatusApiGameTileTileIdUpgradeStatusGet
     * @summary Upgrade Status
     * @request GET:/api/game/tile/{tile_id}/upgrade/status
     * @secure
     */
    upgradeStatusApiGameTileTileIdUpgradeStatusGet: (
      tileId: string,
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationError>({
        path: `/api/game/tile/${tileId}/upgrade/status`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Fractions
     * @name CreateFractionApiFractionsCreatePost
     * @summary Create Fraction
     * @request POST:/api/fractions/create
     * @secure
     */
    createFractionApiFractionsCreatePost: (
      data: CreateFractionRequest,
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationError>({
        path: `/api/fractions/create`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Fractions
     * @name JoinFractionApiFractionsJoinPost
     * @summary Join Fraction
     * @request POST:/api/fractions/join
     * @secure
     */
    joinFractionApiFractionsJoinPost: (
      data: JoinFractionRequest,
      params: RequestParams = {},
    ) =>
      this.request<any, HTTPValidationError>({
        path: `/api/fractions/join`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Fractions
     * @name LeaveFractionApiFractionsLeavePost
     * @summary Leave Fraction
     * @request POST:/api/fractions/leave
     * @secure
     */
    leaveFractionApiFractionsLeavePost: (params: RequestParams = {}) =>
      this.request<any, any>({
        path: `/api/fractions/leave`,
        method: "POST",
        secure: true,
        format: "json",
        ...params,
      }),
  };
}
