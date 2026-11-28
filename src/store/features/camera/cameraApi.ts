import { createApi } from "@reduxjs/toolkit/query/react";

import { baseQueryWithReauth } from "@/lib/api";
import type {
  CameraListRequest,
  CameraSaveRequest,
  DetectionConfirmRequest,
  DetectionCreateRequest,
  LabelSaveRequest,
  RuleSaveRequest,
} from "@/types/request/camera";
import type { BaseResponse, PageResponse } from "@/types/response/base";
import type {
  ActionDetectionDto,
  ActionLabelDto,
  ActionRuleDto,
  CameraDto,
} from "@/types/response/camera";

function listParams(params?: CameraListRequest) {
  return {
    pageNum: params?.pageNum ?? 1,
    pageSize: params?.pageSize ?? 50,
    search: params?.search ?? "",
    status: params?.status ?? "",
  };
}

export const cameraApi = createApi({
  reducerPath: "cameraApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Cameras", "Labels", "Rules", "Detections"],
  endpoints: (builder) => ({
    listCameras: builder.query<PageResponse<CameraDto>, CameraListRequest | void>({
      query: (params) => ({ url: "/cameras", params: listParams(params ?? undefined) }),
      providesTags: ["Cameras"],
    }),
    createCamera: builder.mutation<CameraDto, CameraSaveRequest>({
      query: (body) => ({ url: "/cameras", method: "POST", body }),
      transformResponse: (r: BaseResponse<CameraDto>) => r.data as CameraDto,
      invalidatesTags: ["Cameras"],
    }),
    updateCamera: builder.mutation<CameraDto, { id: string; body: CameraSaveRequest }>({
      query: ({ id, body }) => ({ url: `/cameras/${id}`, method: "PUT", body }),
      transformResponse: (r: BaseResponse<CameraDto>) => r.data as CameraDto,
      invalidatesTags: ["Cameras"],
    }),
    deleteCamera: builder.mutation<void, string>({
      query: (id) => ({ url: `/cameras/${id}`, method: "DELETE" }),
      invalidatesTags: ["Cameras"],
    }),
    listLabels: builder.query<PageResponse<ActionLabelDto>, CameraListRequest | void>({
      query: (params) => ({ url: "/cameras/labels", params: listParams(params ?? undefined) }),
      providesTags: ["Labels"],
    }),
    createLabel: builder.mutation<ActionLabelDto, LabelSaveRequest>({
      query: (body) => ({ url: "/cameras/labels", method: "POST", body }),
      transformResponse: (r: BaseResponse<ActionLabelDto>) => r.data as ActionLabelDto,
      invalidatesTags: ["Labels"],
    }),
    updateLabel: builder.mutation<ActionLabelDto, { id: string; body: LabelSaveRequest }>({
      query: ({ id, body }) => ({ url: `/cameras/labels/${id}`, method: "PUT", body }),
      transformResponse: (r: BaseResponse<ActionLabelDto>) => r.data as ActionLabelDto,
      invalidatesTags: ["Labels"],
    }),
    deleteLabel: builder.mutation<void, string>({
      query: (id) => ({ url: `/cameras/labels/${id}`, method: "DELETE" }),
      invalidatesTags: ["Labels", "Rules"],
    }),
    listRules: builder.query<PageResponse<ActionRuleDto>, CameraListRequest | void>({
      query: (params) => ({ url: "/cameras/actions", params: listParams(params ?? undefined) }),
      providesTags: ["Rules"],
    }),
    createRule: builder.mutation<ActionRuleDto, RuleSaveRequest>({
      query: (body) => ({ url: "/cameras/actions", method: "POST", body }),
      transformResponse: (r: BaseResponse<ActionRuleDto>) => r.data as ActionRuleDto,
      invalidatesTags: ["Rules"],
    }),
    updateRule: builder.mutation<ActionRuleDto, { id: string; body: RuleSaveRequest }>({
      query: ({ id, body }) => ({ url: `/cameras/actions/${id}`, method: "PUT", body }),
      transformResponse: (r: BaseResponse<ActionRuleDto>) => r.data as ActionRuleDto,
      invalidatesTags: ["Rules"],
    }),
    deleteRule: builder.mutation<void, string>({
      query: (id) => ({ url: `/cameras/actions/${id}`, method: "DELETE" }),
      invalidatesTags: ["Rules"],
    }),
    listDetections: builder.query<PageResponse<ActionDetectionDto>, CameraListRequest | void>({
      query: (params) => ({ url: "/cameras/detections", params: listParams(params ?? undefined) }),
      providesTags: ["Detections"],
    }),
    createDetection: builder.mutation<ActionDetectionDto, DetectionCreateRequest>({
      query: (body) => ({ url: "/cameras/detections", method: "POST", body }),
      transformResponse: (r: BaseResponse<ActionDetectionDto>) => r.data as ActionDetectionDto,
      invalidatesTags: ["Detections"],
    }),
    confirmDetection: builder.mutation<
      ActionDetectionDto,
      { id: string; body: DetectionConfirmRequest }
    >({
      query: ({ id, body }) => ({
        url: `/cameras/detections/${id}/confirm`,
        method: "POST",
        body,
      }),
      transformResponse: (r: BaseResponse<ActionDetectionDto>) => r.data as ActionDetectionDto,
      invalidatesTags: ["Detections", "Rules"],
    }),
  }),
});

export const {
  useListCamerasQuery,
  useCreateCameraMutation,
  useUpdateCameraMutation,
  useDeleteCameraMutation,
  useListLabelsQuery,
  useCreateLabelMutation,
  useUpdateLabelMutation,
  useDeleteLabelMutation,
  useListRulesQuery,
  useCreateRuleMutation,
  useUpdateRuleMutation,
  useDeleteRuleMutation,
  useListDetectionsQuery,
  useCreateDetectionMutation,
  useConfirmDetectionMutation,
} = cameraApi;
