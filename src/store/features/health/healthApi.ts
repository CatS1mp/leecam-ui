import { createApi } from "@reduxjs/toolkit/query/react";

import { baseQueryWithReauth } from "@/lib/api";
import type { BaseResponse } from "@/types/response/base";

export const healthApi = createApi({
  reducerPath: "healthApi",
  baseQuery: baseQueryWithReauth,
  endpoints: (builder) => ({
    health: builder.query<{ status: string }, void>({
      query: () => "/health",
      transformResponse: (response: BaseResponse<{ status: string }>) =>
        response.data as { status: string },
    }),
  }),
});

export const { useHealthQuery } = healthApi;
