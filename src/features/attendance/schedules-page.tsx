"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/network-error";
import {
  useAssignScheduleMutation,
  useGetWeekScheduleQuery,
  useListShiftsQuery,
  useRemoveScheduleMutation,
} from "@/store/features/attendance/attendanceApi";
import { useListEmployeesQuery } from "@/store/features/hr/hrApi";
import { useListBranchesQuery } from "@/store/features/org/orgApi";

function startOfWeek(d: Date) {
  const x = new Date(d);
  const day = (x.getDay() + 6) % 7;
  x.setDate(x.getDate() - day);
  return x;
}

function fmt(d: Date) {
  return d.toISOString().slice(0, 10);
}

function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export function SchedulesPage() {
  const { data: branchesData } = useListBranchesQuery({ pageNum: 1, pageSize: 50, status: "ACT" });
  const branches = branchesData?.data ?? [];
  const [branchId, setBranchId] = useState("");
  const [weekStart, setWeekStart] = useState(() => fmt(startOfWeek(new Date())));
  const dateFrom = weekStart;
  const dateTo = useMemo(() => fmt(addDays(new Date(`${weekStart}T00:00:00`), 6)), [weekStart]);

  const effectiveBranchId = branchId || branches[0]?.id || "";

  const { data: shifts = [] } = useListShiftsQuery(
    effectiveBranchId ? { branchId: effectiveBranchId } : undefined,
    { skip: !effectiveBranchId },
  );
  const { data: employeesData } = useListEmployeesQuery(
    { pageNum: 1, pageSize: 100, status: "ACT", branchId: effectiveBranchId },
    { skip: !effectiveBranchId },
  );
  const { data: week, error, isFetching } = useGetWeekScheduleQuery(
    { branchId: effectiveBranchId, dateFrom, dateTo },
    { skip: !effectiveBranchId },
  );
  const [assign, assignState] = useAssignScheduleMutation();
  const [remove, removeState] = useRemoveScheduleMutation();

  const [shiftId, setShiftId] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [workDate, setWorkDate] = useState(dateFrom);
  const [formError, setFormError] = useState("");

  const employees = employeesData?.data ?? [];
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => fmt(addDays(new Date(`${dateFrom}T00:00:00`), i))),
    [dateFrom],
  );

  async function onAssign(e: React.FormEvent) {
    e.preventDefault();
    if (!effectiveBranchId || !shiftId || !employeeId) return;
    setFormError("");
    try {
      await assign({
        branchId: effectiveBranchId,
        shiftId,
        employeeId,
        workDate,
      }).unwrap();
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Lịch ca</h1>
      <p className="text-sm text-[var(--muted)]">
        Xếp việc theo tuần. Nghỉ công ty (đóng cửa cả CN) chưa làm — xem note trong kế hoạch.
      </p>

      <div className="flex flex-wrap gap-3">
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
        <div>
          <Label>Tuần từ ngày</Label>
          <Input
            type="date"
            className="mt-1"
            value={weekStart}
            onChange={(e) => setWeekStart(e.target.value)}
          />
        </div>
      </div>

      <form
        onSubmit={onAssign}
        className="grid gap-3 rounded-lg border border-[var(--border)] bg-white p-4 sm:grid-cols-4"
      >
        <div>
          <Label>Ngày</Label>
          <Input type="date" value={workDate} onChange={(e) => setWorkDate(e.target.value)} required />
        </div>
        <div>
          <Label>Ca</Label>
          <select
            className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
            value={shiftId}
            onChange={(e) => setShiftId(e.target.value)}
            required
          >
            <option value="">—</option>
            {shifts.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.startTime}-{s.endTime})
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label>Nhân viên</Label>
          <select
            className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            required
          >
            <option value="">—</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.code} — {emp.fullName}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end">
          <Button type="submit" disabled={assignState.isLoading}>
            Xếp ca
          </Button>
        </div>
        {formError ? <p className="sm:col-span-4 text-sm text-red-600">{formError}</p> : null}
      </form>

      {week?.warnings?.length ? (
        <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
          {week.warnings.map((w) => (
            <div key={`${w.workDate}-${w.shiftId}`}>
              {w.workDate} · {w.shiftName}: {w.assignedCount}/{w.minHeadcount} (thiếu người)
            </div>
          ))}
        </div>
      ) : null}

      {isFetching ? <p className="text-sm text-[var(--muted)]">Đang tải…</p> : null}
      {error ? <p className="text-sm text-red-600">{getApiErrorMessage(error)}</p> : null}

      <div className="overflow-x-auto rounded-lg border border-[var(--border)] bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-[var(--page)] text-left">
            <tr>
              <th className="px-3 py-2">Ngày</th>
              <th className="px-3 py-2">Ca</th>
              <th className="px-3 py-2">NV</th>
              <th className="px-3 py-2">Điều chỉnh</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {(week?.items ?? [])
              .slice()
              .sort((a, b) => a.workDate.localeCompare(b.workDate))
              .map((item) => (
                <tr key={item.id} className="border-t border-[var(--border)]">
                  <td className="px-3 py-2">{item.workDate}</td>
                  <td className="px-3 py-2">
                    {item.shiftName} ({item.shiftStart}-{item.shiftEnd})
                  </td>
                  <td className="px-3 py-2">
                    {item.employeeCode} — {item.employeeName}
                  </td>
                  <td className="px-3 py-2">
                    <div className="space-y-0.5">
                      {item.leaveType === "LEAVE" ? (
                        <div className="text-amber-700">Nghỉ</div>
                      ) : item.leaveType === "LATE" ? (
                        <div className="text-amber-700">Đi muộn</div>
                      ) : item.leaveType === "EARLY" ? (
                        <div className="text-amber-700">Về sớm</div>
                      ) : item.leaveType ? (
                        <div>{item.leaveType}</div>
                      ) : null}
                      {item.exchangeNote ? (
                        <div className="text-xs text-[var(--muted)]">{item.exchangeNote}</div>
                      ) : null}
                      {!item.leaveType && !item.exchangeNote ? "—" : null}
                    </div>
                  </td>
                  <td className="px-3 py-2 text-right">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={removeState.isLoading}
                      onClick={() => remove(item.id)}
                    >
                      Gỡ
                    </Button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
        {!week?.items?.length && !isFetching ? (
          <p className="p-4 text-sm text-[var(--muted)]">
            Chưa có xếp ca tuần {dateFrom} → {dateTo}. Các ngày: {days.join(", ")}.
          </p>
        ) : null}
      </div>
    </div>
  );
}
