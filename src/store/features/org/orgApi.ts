import { createApi } from "@reduxjs/toolkit/query/react";

import { baseQueryWithReauth } from "@/lib/api";
import type {
  AccountSaveRequest,
  BranchSaveRequest,
  OrgListRequest,
  PermissionSaveRequest,
  RoleUpdateRequest,
} from "@/types/request/org";
import type { BaseResponse, PageResponse } from "@/types/response/base";
import type {
  AccountDto,
  BranchDto,
  PermissionMatrixDto,
  RoleDto,
} from "@/types/response/org";

function listParams(params?: OrgListRequest) {
  return {
    pageNum: params?.pageNum ?? 1,
    pageSize: params?.pageSize ?? 20,
    search: params?.search ?? "",
    status: params?.status ?? "",
  };
}

export const orgApi = createApi({
  reducerPath: "orgApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Branches", "Accounts", "Roles", "Permissions"],
  endpoints: (builder) => ({
    listBranches: builder.query<PageResponse<BranchDto>, OrgListRequest | void>({
      query: (params) => ({ url: "/org/branches", params: listParams(params ?? undefined) }),
      transformResponse: (r: PageResponse<BranchDto>) => r,
      providesTags: ["Branches"],
    }),
    createBranch: builder.mutation<BranchDto, BranchSaveRequest>({
      query: (body) => ({ url: "/org/branches", method: "POST", body }),
      transformResponse: (r: BaseResponse<BranchDto>) => r.data as BranchDto,
      invalidatesTags: ["Branches"],
    }),
    updateBranch: builder.mutation<BranchDto, { id: string; body: BranchSaveRequest }>({
      query: ({ id, body }) => ({ url: `/org/branches/${id}`, method: "PUT", body }),
      transformResponse: (r: BaseResponse<BranchDto>) => r.data as BranchDto,
      invalidatesTags: ["Branches"],
    }),
    listAccounts: builder.query<PageResponse<AccountDto>, OrgListRequest | void>({
      query: (params) => ({ url: "/org/accounts", params: listParams(params ?? undefined) }),
      transformResponse: (r: PageResponse<AccountDto>) => r,
      providesTags: ["Accounts"],
    }),
    createAccount: builder.mutation<AccountDto, AccountSaveRequest>({
      query: (body) => ({ url: "/org/accounts", method: "POST", body }),
      transformResponse: (r: BaseResponse<AccountDto>) => r.data as AccountDto,
      invalidatesTags: ["Accounts"],
    }),
    updateAccount: builder.mutation<AccountDto, { id: string; body: AccountSaveRequest }>({
      query: ({ id, body }) => ({ url: `/org/accounts/${id}`, method: "PUT", body }),
      transformResponse: (r: BaseResponse<AccountDto>) => r.data as AccountDto,
      invalidatesTags: ["Accounts"],
    }),
    listRoles: builder.query<PageResponse<RoleDto>, OrgListRequest | void>({
      query: (params) => ({ url: "/org/roles", params: listParams(params ?? undefined) }),
      transformResponse: (r: PageResponse<RoleDto>) => r,
      providesTags: ["Roles"],
    }),
    updateRole: builder.mutation<RoleDto, { id: string; body: RoleUpdateRequest }>({
      query: ({ id, body }) => ({ url: `/org/roles/${id}`, method: "PUT", body }),
      transformResponse: (r: BaseResponse<RoleDto>) => r.data as RoleDto,
      invalidatesTags: ["Roles"],
    }),
    getRolePermissions: builder.query<PermissionMatrixDto, string>({
      query: (roleId) => `/org/roles/${roleId}/permissions`,
      transformResponse: (r: BaseResponse<PermissionMatrixDto>) => r.data as PermissionMatrixDto,
      providesTags: (_r, _e, roleId) => [{ type: "Permissions", id: roleId }],
    }),
    saveRolePermissions: builder.mutation<
      PermissionMatrixDto,
      { roleId: string; body: PermissionSaveRequest }
    >({
      query: ({ roleId, body }) => ({
        url: `/org/roles/${roleId}/permissions`,
        method: "PUT",
        body,
      }),
      transformResponse: (r: BaseResponse<PermissionMatrixDto>) => r.data as PermissionMatrixDto,
      invalidatesTags: (_r, _e, arg) => [{ type: "Permissions", id: arg.roleId }],
    }),
  }),
});

export const {
  useListBranchesQuery,
  useCreateBranchMutation,
  useUpdateBranchMutation,
  useListAccountsQuery,
  useCreateAccountMutation,
  useUpdateAccountMutation,
  useListRolesQuery,
  useUpdateRoleMutation,
  useGetRolePermissionsQuery,
  useSaveRolePermissionsMutation,
} = orgApi;
