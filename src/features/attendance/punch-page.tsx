"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/network-error";
import { nowVnHm, vnDateTimeToInstant } from "@/lib/time";
import {
  useCheckInMutation,
  useCheckOutMutation,
  useGetPunchBoardQuery,
} from "@/store/features/attendance/attendanceApi";
import { useListBranchesQuery } from "@/store/features/org/orgApi";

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

function stateLabel(state: string) {
  switch (state) {
    case "ON_LEAVE":
      return "Nghỉ";
    case "CHECKED_IN":
      return "Đã vào";
    case "CHECKED_OUT":
      return "Đã ra";
    default:
      return "Chưa vào";
  }
}

export function PunchPage() {
  const { data: branchesData } = useListBranchesQuery({ pageNum: 1, pageSize: 50, status: "ACT" });
  const branches = branchesData?.data ?? [];
  const [branchId, setBranchId] = useState("");
  const effectiveBranchId = branchId || branches[0]?.id || "";

  const { data, error, isFetching, refetch } = useGetPunchBoardQuery(
    { branchId: effectiveBranchId },
    { skip: !effectiveBranchId },
  );
  const [checkIn, checkInState] = useCheckInMutation();
  const [checkOut, checkOutState] = useCheckOutMutation();
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [inTimes, setInTimes] = useState<Record<string, string>>({});
  const [outTimes, setOutTimes] = useState<Record<string, string>>({});

  const workDate = data?.workDate ?? "";
  const items = data?.items ?? [];

  useEffect(() => {
    if (!items.length) return;
    const hm = nowVnHm();
    setInTimes((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const row of items) {
        const key = `${row.employeeId}:${row.shiftId}`;
        if (row.canCheckIn && !next[key]) {
          next[key] = row.shiftStart || hm;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
    setOutTimes((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const row of items) {
        const key = `${row.employeeId}:${row.shiftId}`;
        if (row.canCheckOut && !next[key]) {
          next[key] = row.shiftEnd || hm;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [items]);

  async function onCheckIn(employeeId: string, shiftId: string) {
    if (!effectiveBranchId || !workDate) return;
    const rowKey = `${employeeId}:${shiftId}`;
    const hm = inTimes[rowKey];
    if (!hm) {
      setActionError("Nhập giờ vào thực tế.");
      return;
    }
    setActionError("");
    setBusyId(rowKey);
    try {
      await checkIn({
        branchId: effectiveBranchId,
        employeeId,
        shiftId,
        checkInOn: vnDateTimeToInstant(workDate, hm),
        workDate,
      }).unwrap();
    } catch (err) {
      setActionError(getApiErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  async function onCheckOut(employeeId: string, shiftId: string) {
    if (!effectiveBranchId || !workDate) return;
    const rowKey = `${employeeId}:${shiftId}`;
    const hm = outTimes[rowKey];
    if (!hm) {
      setActionError("Nhập giờ ra thực tế.");
      return;
    }
    setActionError("");
    setBusyId(rowKey);
    try {
      await checkOut({
        branchId: effectiveBranchId,
        employeeId,
        shiftId,
        checkOutOn: vnDateTimeToInstant(workDate, hm),
        workDate,
      }).unwrap();
    } catch (err) {
      setActionError(getApiErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  const pending = checkInState.isLoading || checkOutState.isLoading;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Chấm công</h1>
      <p className="text-sm text-[var(--muted)]">
        Quản lý chi nhánh ghi giờ vào/ra thực tế theo ca (giờ theo lịch Việt Nam).
      </p>

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <Label>Chi nhánh</Label>
          <select
            className="mt-1 h-9 rounded-md border border-[var(--border)] px-3 text-sm"
            value={effectiveBranchId}
            onChange={(e) => setBranchId(e.target.value)}
          >
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.code} — {b.name}
              </option>
            ))}
          </select>
        </div>
        <Button type="button" variant="outline" onClick={() => refetch()} disabled={isFetching}>
          Làm mới
        </Button>
      </div>

      {data ? (
        <div className="flex flex-wrap gap-4 text-sm">
          <span>
            Ngày: <strong>{data.workDate}</strong>
          </span>
          <span>
            Có mặt:{" "}
            <strong className="text-[var(--primary)]">
              {data.presentCount}/{data.scheduledCount}
            </strong>
          </span>
          <span>
            Định mức: <strong>{data.minHeadcount}</strong>
          </span>
        </div>
      ) : null}

      {error ? (
        <p className="text-sm text-red-600">{getApiErrorMessage(error)}</p>
      ) : null}
      {actionError ? <p className="text-sm text-red-600">{actionError}</p> : null}

      <div className="overflow-x-auto rounded-lg border border-[var(--border)] bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-[var(--page)] text-left">
            <tr>
              <th className="px-3 py-2 font-medium">Nhân viên</th>
              <th className="px-3 py-2 font-medium">Ca</th>
              <th className="px-3 py-2 font-medium">Trạng thái</th>
              <th className="px-3 py-2 font-medium">Giờ vào</th>
              <th className="px-3 py-2 font-medium">Giờ ra</th>
              <th className="px-3 py-2 font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {isFetching && !data ? (
              <tr>
                <td className="px-3 py-4 text-[var(--muted)]" colSpan={6}>
                  Đang tải…
                </td>
              </tr>
            ) : null}
            {!isFetching && items.length === 0 ? (
              <tr>
                <td className="px-3 py-4 text-[var(--muted)]" colSpan={6}>
                  Không có ai xếp ca hôm nay.
                </td>
              </tr>
            ) : null}
            {items.map((row) => {
              const rowKey = `${row.employeeId}:${row.shiftId}`;
              return (
                <tr key={rowKey} className="border-t border-[var(--border)]">
                  <td className="px-3 py-2">
                    {row.employeeCode} · {row.employeeName}
                  </td>
                  <td className="px-3 py-2">
                    {row.shiftName} ({row.shiftStart}–{row.shiftEnd})
                  </td>
                  <td className="px-3 py-2">{stateLabel(row.punchState)}</td>
                  <td className="px-3 py-2">
                    {row.canCheckIn ? (
                      <Input
                        type="time"
                        className="h-8 w-[7.5rem]"
                        value={inTimes[rowKey] ?? ""}
                        onChange={(e) =>
                          setInTimes((prev) => ({ ...prev, [rowKey]: e.target.value }))
                        }
                      />
                    ) : (
                      formatClock(row.checkInOn)
                    )}
                  </td>
                  <td className="px-3 py-2">
                    {row.canCheckOut ? (
                      <Input
                        type="time"
                        className="h-8 w-[7.5rem]"
                        value={outTimes[rowKey] ?? ""}
                        onChange={(e) =>
                          setOutTimes((prev) => ({ ...prev, [rowKey]: e.target.value }))
                        }
                      />
                    ) : (
                      formatClock(row.checkOutOn)
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex gap-2">
                      {row.canCheckIn ? (
                        <Button
                          type="button"
                          size="sm"
                          disabled={pending && busyId === rowKey}
                          onClick={() => onCheckIn(row.employeeId, row.shiftId)}
                        >
                          Check-in
                        </Button>
                      ) : null}
                      {row.canCheckOut ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={pending && busyId === rowKey}
                          onClick={() => onCheckOut(row.employeeId, row.shiftId)}
                        >
                          Check-out
                        </Button>
                      ) : null}
                      {!row.canCheckIn && !row.canCheckOut ? (
                        <span className="text-[var(--muted)]">—</span>
                      ) : null}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
