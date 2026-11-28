import {
  fetchBaseQuery,
  type BaseQueryApi,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query";

const serverUri = process.env.NEXT_PUBLIC_SERVER_URI?.replace(/\/+$/, "");

if (!serverUri) {
  throw new Error("NEXT_PUBLIC_SERVER_URI is not configured");
}

const apiBaseUrl = `${serverUri}/api/v1`;

const ACCESS_KEY = "leecam.accessToken";
const REFRESH_KEY = "leecam.refreshToken";

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACCESS_KEY);
}

export function setTokens(access: string, refresh: string) {
  localStorage.setItem(ACCESS_KEY, access);
  localStorage.setItem(REFRESH_KEY, refresh);
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: apiBaseUrl,
  prepareHeaders: (headers) => {
    headers.set("accept", "application/json");
    const token = getAccessToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return headers;
  },
});

const isAuthRequest = (args: string | FetchArgs): boolean => {
  const url = typeof args === "string" ? args : args.url;
  return ["/auth/login", "/auth/token/refresh"].includes(url.split("?")[0]);
};

export const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);
  if (result.error?.status !== 401 || isAuthRequest(args) || api.signal.aborted) {
    return result;
  }

  const refresh = typeof window === "undefined" ? null : localStorage.getItem(REFRESH_KEY);
  if (!refresh) {
    expireSession(api);
    return result;
  }

  const refreshResult = await rawBaseQuery(
    { url: "/auth/token/refresh", method: "POST", body: { refresh } },
    api,
    extraOptions,
  );

  const payload = refreshResult.data as { data?: { access?: string } } | undefined;
  const access = payload?.data?.access;
  if (!access) {
    clearTokens();
    expireSession(api);
    return result;
  }

  localStorage.setItem(ACCESS_KEY, access);
  result = await rawBaseQuery(args, api, extraOptions);
  return result;
};

function expireSession(api: BaseQueryApi) {
  api.dispatch({ type: "session/expired" });
  if (typeof window === "undefined") return;
  if (window.location.pathname !== "/login") {
    window.location.assign("/login");
  }
}
