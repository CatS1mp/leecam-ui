import { createApi } from "@reduxjs/toolkit/query/react";

import { baseQueryWithReauth, clearTokens, setTokens } from "@/lib/api";
import type { BaseResponse } from "@/types/response/base";

export interface AuthPermission {
  code: string;
  create: boolean;
  read: boolean;
  update: boolean;
  delete: boolean;
  configure: boolean;
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  roles?: { code: string; name: string }[];
  scope?: { type: "ALL" | "BRANCH"; branchIds: string[] };
  permissions?: AuthPermission[];
}

export interface MenuItem {
  id: string;
  code: string;
  name: string;
  path: string | null;
  icon: string | null;
  level: number;
  sequence: number;
  children?: MenuItem[];
}

export interface LoginResult {
  access: string;
  refresh: string;
  user: AuthUser;
}

export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Session", "Menu"],
  endpoints: (builder) => ({
    login: builder.mutation<LoginResult, { email: string; password: string }>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
      transformResponse: (response: BaseResponse<LoginResult>) => response.data as LoginResult,
      async onQueryStarted(_arg, { queryFulfilled }) {
        const { data } = await queryFulfilled;
        setTokens(data.access, data.refresh);
      },
      invalidatesTags: ["Session", "Menu"],
    }),
    logout: builder.mutation<void, void>({
      queryFn: () => {
        clearTokens();
        return { data: undefined };
      },
      invalidatesTags: ["Session", "Menu"],
    }),
    me: builder.query<AuthUser, void>({
      query: () => "/auth/me",
      transformResponse: (response: BaseResponse<AuthUser>) => response.data as AuthUser,
      providesTags: ["Session"],
    }),
    menu: builder.query<MenuItem[], void>({
      query: () => "/auth/menu",
      transformResponse: (response: BaseResponse<MenuItem[]>) => response.data ?? [],
      providesTags: ["Menu"],
    }),
  }),
});

export const { useLoginMutation, useLogoutMutation, useMeQuery, useMenuQuery } = authApi;
