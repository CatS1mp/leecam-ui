import { createApi } from "@reduxjs/toolkit/query/react";

import { baseQueryWithReauth } from "@/lib/api";
import type {
  ContractListRequest,
  ContractSaveRequest,
  EmployeeListRequest,
  EmployeeSaveRequest,
} from "@/types/request/hr";
import type { BaseResponse, PageResponse } from "@/types/response/base";
import type { CatalogCodeDto, ContractDto, EmployeeDto } from "@/types/response/hr";

export const hrApi = createApi({
  reducerPath: "hrApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Employees", "Contracts", "Catalog"],
  endpoints: (builder) => ({
    listCatalogCodes: builder.query<CatalogCodeDto[], string>({
      query: (typeCode) => `/catalog/codes/${typeCode}`,
      transformResponse: (r: BaseResponse<CatalogCodeDto[]>) => r.data ?? [],
      providesTags: ["Catalog"],
    }),
    listEmployees: builder.query<PageResponse<EmployeeDto>, EmployeeListRequest | void>({
      query: (params) => ({
        url: "/hr/employees",
        params: {
          pageNum: params?.pageNum ?? 1,
          pageSize: params?.pageSize ?? 50,
          search: params?.search ?? "",
          status: params?.status ?? "",
          employeeStatus: params?.employeeStatus ?? "",
          ...(params?.branchId != null ? { branchId: params.branchId } : {}),
        },
      }),
      transformResponse: (r: PageResponse<EmployeeDto>) => r,
      providesTags: ["Employees"],
    }),
    createEmployee: builder.mutation<EmployeeDto, EmployeeSaveRequest>({
      query: (body) => ({ url: "/hr/employees", method: "POST", body }),
      transformResponse: (r: BaseResponse<EmployeeDto>) => r.data as EmployeeDto,
      invalidatesTags: ["Employees"],
    }),
    updateEmployee: builder.mutation<EmployeeDto, { id: string; body: EmployeeSaveRequest }>({
      query: ({ id, body }) => ({ url: `/hr/employees/${id}`, method: "PUT", body }),
      transformResponse: (r: BaseResponse<EmployeeDto>) => r.data as EmployeeDto,
      invalidatesTags: ["Employees"],
    }),
    listContracts: builder.query<PageResponse<ContractDto>, ContractListRequest | void>({
      query: (params) => ({
        url: "/hr/contracts",
        params: {
          pageNum: params?.pageNum ?? 1,
          pageSize: params?.pageSize ?? 50,
          search: params?.search ?? "",
          contractStatus: params?.contractStatus ?? "",
          ...(params?.employeeId != null ? { employeeId: params.employeeId } : {}),
          ...(params?.expiringWithinDays != null
            ? { expiringWithinDays: params.expiringWithinDays }
            : {}),
        },
      }),
      transformResponse: (r: PageResponse<ContractDto>) => r,
      providesTags: ["Contracts"],
    }),
    createContract: builder.mutation<ContractDto, ContractSaveRequest>({
      query: (body) => ({ url: "/hr/contracts", method: "POST", body }),
      transformResponse: (r: BaseResponse<ContractDto>) => r.data as ContractDto,
      invalidatesTags: ["Contracts"],
    }),
    updateContract: builder.mutation<ContractDto, { id: string; body: ContractSaveRequest }>({
      query: ({ id, body }) => ({ url: `/hr/contracts/${id}`, method: "PUT", body }),
      transformResponse: (r: BaseResponse<ContractDto>) => r.data as ContractDto,
      invalidatesTags: ["Contracts"],
    }),
  }),
});

export const {
  useListCatalogCodesQuery,
  useListEmployeesQuery,
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
  useListContractsQuery,
  useCreateContractMutation,
  useUpdateContractMutation,
} = hrApi;
