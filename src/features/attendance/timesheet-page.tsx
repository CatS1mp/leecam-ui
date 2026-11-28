"use client";

import { useMemo, useState } from "react";

import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/network-error";
import { useListTimesheetQuery } from "@/store/features/attendance/attendanceApi";
import { useListBranchesQuery } from "@/store/features/org/orgApi";

function todayLocal() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function monthStartLocal() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}-01`;
}

function formatClock(iso: string | null | undefined) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleTimeString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function TimesheetPage() {
  const { data: branchesData } = useListBranchesQuery({ pageNum: 1, pageSize: 50, status: "ACT" });
  const branches = branchesData?.data ?? [];
  const [branchId, setBranchId] = useState("");
  const [dateFrom, setDateFrom] = useState(monthStartLocal);
  const [dateTo, setDateTo] = useState(todayLocal);

  const queryArgs = useMemo(
    () => ({
      pageNum: 1,
      pageSize: 50,
      dateFrom,
      dateTo,
      ...(branchId ? { branchId } : {}),
    }),
    [branchId, dateFrom, dateTo],
  );

  const { data, error, isLoading } = useListTimesheetQuery(queryArgs);
  const rows = data?.data ?? [];

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Bảng công</h1>
      <p className="text-sm text-[var(--muted)]">
        Xem giờ vào/ra đã chấm. Sửa giờ / chốt công — làm sau.
      </p>

      <div className="flex flex-wrap gap-3">
        <div>
          <Label>Chi nhánh</Label>
          <select
            className="mt-1 h-9 rounded-md border border-[var(--border)] px-3 text-sm"
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
          >
            <option value="">Tất cả (theo quyền)</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.code} — {b.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label>Từ ngày</Label>
          <input
            type="date"
            className="mt-1 h-9 rounded-md border border-[var(--border)] px-3 text-sm"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
          />
        </div>
        <div>
          <Label>Đến ngày</Label>
          <input
            type="date"
            className="mt-1 h-9 rounded-md border border-[var(--border)] px-3 text-sm"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
          />
        </div>
      </div>

      {error ? (
        <p className="text-sm text-red-600">{getApiErrorMessage(error)}</p>
      ) : null}

      <div className="overflow-x-auto rounded-lg border border-[var(--border)] bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-[var(--page)] text-left">
            <tr>
              <th className="px-3 py-2 font-medium">Ngày</th>
              <th className="px-3 py-2 font-medium">Nhân viên</th>
              <th className="px-3 py-2 font-medium">Ca</th>
              <th className="px-3 py-2 font-medium">Vào</th>
              <th className="px-3 py-2 font-medium">Ra</th>
              <th className="px-3 py-2 font-medium">Nguồn</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td className="px-3 py-4 text-[var(--muted)]" colSpan={6}>
                  Đang tải…
                </td>
              </tr>
            ) : null}
            {!isLoading && rows.length === 0 ? (
              <tr>
                <td className="px-3 py-4 text-[var(--muted)]" colSpan={6}>
                  Không có bản ghi trong khoảng ngày.
                </td>
              </tr>
            ) : null}
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-[var(--border)]">
                <td className="px-3 py-2">{row.workDate}</td>
                <td className="px-3 py-2">
                  {row.employeeCode} · {row.employeeName}
                </td>
                <td className="px-3 py-2">
                  {row.shiftName
                    ? `${row.shiftName}${row.shiftStart && row.shiftEnd ? ` (${row.shiftStart}–${row.shiftEnd})` : ""}`
                    : "—"}
                </td>
                <td className="px-3 py-2">{formatClock(row.checkInOn)}</td>
                <td className="px-3 py-2">{formatClock(row.checkOutOn)}</td>
                <td className="px-3 py-2">{row.source ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data ? (
        <p className="text-xs text-[var(--muted)]">Tổng {data.total} bản ghi</p>
      ) : null}
    </div>
  );
}
