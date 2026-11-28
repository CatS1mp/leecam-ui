import { createApi } from "@reduxjs/toolkit/query/react";

import { baseQueryWithReauth } from "@/lib/api";
import type { BaseResponse, PageResponse } from "@/types/response/base";

export interface ShiftDto {
  id: string;
  branchId: string | null;
  code: string;
  name: string;
  startTime: string;
  endTime: string;
  status: string;
}

export interface ScheduleItemDto {
  id: string;
  branchId: string;
  shiftId: string;
  shiftCode?: string;
  shiftName?: string;
  shiftStart?: string;
  shiftEnd?: string;
  employeeId: string;
  employeeCode?: string;
  employeeName?: string;
  workDate: string;
  leaveType?: string | null;
  exchangeNote?: string | null;
  exchangeId?: string | null;
  status: string;
}

export interface WeekScheduleDto {
  branchId: string;
  minHeadcount: number;
  items: ScheduleItemDto[];
  warnings: {
    workDate: string;
    shiftId: string;
    shiftName?: string;
    assignedCount: number;
    minHeadcount: number;
  }[];
}

export interface LeaveDto {
  id: string;
  employeeId: string;
  employeeCode?: string;
  employeeName?: string;
  branchId: string;
  shiftId?: string | null;
  shiftName?: string | null;
  shiftStart?: string | null;
  shiftEnd?: string | null;
  leaveType: string;
  workDate: string;
  fromTime?: string | null;
  toTime?: string | null;
  note?: string | null;
}

export interface ScheduleExchangeResultDto {
  exchangeId: string;
  scheduleIdA: string;
  scheduleIdB: string;
  employeeIdA: string;
  employeeIdB: string;
}

export interface PunchBoardItemDto {
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  shiftId: string;
  shiftName: string;
  shiftStart: string;
  shiftEnd: string;
  leaveType?: string | null;
  attendanceId?: string | null;
  checkInOn?: string | null;
  checkOutOn?: string | null;
  punchState: "ON_LEAVE" | "CHECKED_IN" | "CHECKED_OUT" | "NOT_IN";
  canCheckIn: boolean;
  canCheckOut: boolean;
}

export interface PunchBoardDto {
  branchId: string;
  workDate: string;
  presentCount: number;
  scheduledCount: number;
  minHeadcount: number;
  items: PunchBoardItemDto[];
}

export interface AttendanceLogDto {
  id: string;
  employeeId: string;
  employeeCode?: string;
  employeeName?: string;
  branchId: string;
  shiftId?: string | null;
  shiftName?: string | null;
  shiftStart?: string | null;
  shiftEnd?: string | null;
  workDate: string;
  checkInOn?: string | null;
  checkOutOn?: string | null;
  source?: string;
  punchedByUserId?: string | null;
  status?: string;
}

export interface HeadcountDto {
  branchId: string;
  branchCode: string;
  branchName: string;
  workDate: string;
  presentCount: number;
  scheduledCount: number;
  minHeadcount: number;
}

export const attendanceApi = createApi({
  reducerPath: "attendanceApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Shifts", "Schedules", "Leaves", "Punch", "Timesheet", "Headcount"],
  endpoints: (builder) => ({
    listShifts: builder.query<ShiftDto[], { branchId?: string } | void>({
      query: (params) => ({
        url: "/attendance/shifts",
        params: params?.branchId != null ? { branchId: params.branchId } : {},
      }),
      transformResponse: (r: BaseResponse<ShiftDto[]>) => r.data ?? [],
      providesTags: ["Shifts"],
    }),
    createShift: builder.mutation<
      ShiftDto,
      { branchId?: string | null; code: string; name: string; startTime: string; endTime: string }
    >({
      query: (body) => ({ url: "/attendance/shifts", method: "POST", body }),
      transformResponse: (r: BaseResponse<ShiftDto>) => r.data as ShiftDto,
      invalidatesTags: ["Shifts"],
    }),
    getWeekSchedule: builder.query<
      WeekScheduleDto,
      { branchId: string; dateFrom: string; dateTo: string }
    >({
      query: (params) => ({ url: "/attendance/schedules/week", params }),
      transformResponse: (r: BaseResponse<WeekScheduleDto>) => r.data as WeekScheduleDto,
      providesTags: ["Schedules"],
    }),
    assignSchedule: builder.mutation<
      ScheduleItemDto,
      { branchId: string; shiftId: string; employeeId: string; workDate: string }
    >({
      query: (body) => ({ url: "/attendance/schedules", method: "POST", body }),
      transformResponse: (r: BaseResponse<ScheduleItemDto>) => r.data as ScheduleItemDto,
      invalidatesTags: ["Schedules"],
    }),
    removeSchedule: builder.mutation<{ id: string }, string>({
      query: (id) => ({ url: `/attendance/schedules/${id}`, method: "DELETE" }),
      invalidatesTags: ["Schedules"],
    }),
    exchangeSchedules: builder.mutation<
      ScheduleExchangeResultDto,
      { scheduleIdA: string; scheduleIdB: string; note?: string | null }
    >({
      query: (body) => ({ url: "/attendance/schedules/exchange", method: "POST", body }),
      transformResponse: (r: BaseResponse<ScheduleExchangeResultDto>) =>
        r.data as ScheduleExchangeResultDto,
      invalidatesTags: ["Schedules", "Leaves", "Punch"],
    }),
    listLeaves: builder.query<
      PageResponse<LeaveDto>,
      { pageNum?: number; pageSize?: number; branchId?: string; dateFrom?: string; dateTo?: string }
    >({
      query: (params) => ({
        url: "/attendance/leaves",
        params: {
          pageNum: params?.pageNum ?? 1,
          pageSize: params?.pageSize ?? 50,
          ...(params?.branchId != null ? { branchId: params.branchId } : {}),
          ...(params?.dateFrom ? { dateFrom: params.dateFrom } : {}),
          ...(params?.dateTo ? { dateTo: params.dateTo } : {}),
        },
      }),
      transformResponse: (r: PageResponse<LeaveDto>) => r,
      providesTags: ["Leaves"],
    }),
    createLeave: builder.mutation<
      LeaveDto,
      {
        employeeId: string;
        branchId: string;
        shiftId: string;
        leaveType: string;
        workDate: string;
        fromTime?: string | null;
        toTime?: string | null;
        note?: string | null;
      }
    >({
      query: (body) => ({ url: "/attendance/leaves", method: "POST", body }),
      transformResponse: (r: BaseResponse<LeaveDto>) => r.data as LeaveDto,
      invalidatesTags: ["Leaves", "Schedules", "Punch"],
    }),
    removeLeave: builder.mutation<{ id: string }, string>({
      query: (id) => ({ url: `/attendance/leaves/${id}`, method: "DELETE" }),
      invalidatesTags: ["Leaves", "Schedules", "Punch"],
    }),
    getPunchBoard: builder.query<PunchBoardDto, { branchId: string; workDate?: string }>({
      query: (params) => ({
        url: "/attendance/punch/board",
        params: {
          branchId: params.branchId,
          ...(params.workDate ? { workDate: params.workDate } : {}),
        },
      }),
      transformResponse: (r: BaseResponse<PunchBoardDto>) => r.data as PunchBoardDto,
      providesTags: ["Punch"],
    }),
    checkIn: builder.mutation<
      AttendanceLogDto,
      {
        branchId: string;
        employeeId: string;
        shiftId: string;
        checkInOn: string;
        workDate?: string;
      }
    >({
      query: (body) => ({ url: "/attendance/punch/check-in", method: "POST", body }),
      transformResponse: (r: BaseResponse<AttendanceLogDto>) => r.data as AttendanceLogDto,
      invalidatesTags: ["Punch", "Timesheet", "Headcount"],
    }),
    checkOut: builder.mutation<
      AttendanceLogDto,
      {
        branchId: string;
        employeeId: string;
        shiftId: string;
        checkOutOn: string;
        workDate?: string;
      }
    >({
      query: (body) => ({ url: "/attendance/punch/check-out", method: "POST", body }),
      transformResponse: (r: BaseResponse<AttendanceLogDto>) => r.data as AttendanceLogDto,
      invalidatesTags: ["Punch", "Timesheet", "Headcount"],
    }),
    listTimesheet: builder.query<
      PageResponse<AttendanceLogDto>,
      {
        pageNum?: number;
        pageSize?: number;
        branchId?: string;
        dateFrom: string;
        dateTo: string;
        employeeId?: string;
      }
    >({
      query: (params) => ({
        url: "/attendance/timesheet",
        params: {
          pageNum: params.pageNum ?? 1,
          pageSize: params.pageSize ?? 50,
          dateFrom: params.dateFrom,
          dateTo: params.dateTo,
          ...(params.branchId != null ? { branchId: params.branchId } : {}),
          ...(params.employeeId != null ? { employeeId: params.employeeId } : {}),
        },
      }),
      transformResponse: (r: PageResponse<AttendanceLogDto>) => r,
      providesTags: ["Timesheet"],
    }),
    getHeadcount: builder.query<HeadcountDto[], { workDate?: string } | void>({
      query: (params) => ({
        url: "/attendance/headcount",
        params: params?.workDate ? { workDate: params.workDate } : {},
      }),
      transformResponse: (r: BaseResponse<HeadcountDto[]>) => r.data ?? [],
      providesTags: ["Headcount"],
    }),
  }),
});

export const {
  useListShiftsQuery,
  useCreateShiftMutation,
  useGetWeekScheduleQuery,
  useAssignScheduleMutation,
  useRemoveScheduleMutation,
  useExchangeSchedulesMutation,
  useListLeavesQuery,
  useCreateLeaveMutation,
  useRemoveLeaveMutation,
  useGetPunchBoardQuery,
  useCheckInMutation,
  useCheckOutMutation,
  useListTimesheetQuery,
  useGetHeadcountQuery,
} = attendanceApi;
