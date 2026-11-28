"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/network-error";
import {
  useCreateLeaveMutation,
  useExchangeSchedulesMutation,
  useGetWeekScheduleQuery,
  useListLeavesQuery,
  useRemoveLeaveMutation,
} from "@/store/features/attendance/attendanceApi";
import { useListCatalogCodesQuery, useListEmployeesQuery } from "@/store/features/hr/hrApi";
import { useListBranchesQuery } from "@/store/features/org/orgApi";

const LEAVE_KINDS = new Set(["LEAVE", "LATE", "EARLY"]);

export function AdjustmentsPage() {
  const { data: branchesData } = useListBranchesQuery({ pageNum: 1, pageSize: 50, status: "ACT" });
  const branches = branchesData?.data ?? [];
  const [branchId, setBranchId] = useState("");
  const effectiveBranchId = branchId || branches[0]?.id || "";

  const { data: leaveTypes } = useListCatalogCodesQuery("LEAVE_TYPE");
  const { data: employeesData } = useListEmployeesQuery(
    { pageNum: 1, pageSize: 100, status: "ACT", branchId: effectiveBranchId },
    { skip: !effectiveBranchId },
  );
  const { data, error, isLoading } = useListLeavesQuery(
    { pageNum: 1, pageSize: 50, branchId: effectiveBranchId },
    { skip: !effectiveBranchId },
  );
  const [createLeave, createState] = useCreateLeaveMutation();
  const [exchangeSchedules, exchangeState] = useExchangeSchedulesMutation();
  const [removeLeave, removeState] = useRemoveLeaveMutation();

  const [adjustType, setAdjustType] = useState("LEAVE");
  const [employeeId, setEmployeeId] = useState("");
  const [workDate, setWorkDate] = useState("");
  const [shiftId, setShiftId] = useState("");
  const [scheduleIdA, setScheduleIdA] = useState("");
  const [scheduleIdB, setScheduleIdB] = useState("");
  const [fromTime, setFromTime] = useState("");
  const [toTime, setToTime] = useState("");
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState("");

  const isSwap = adjustType === "SWAP";
  const day = workDate || undefined;
  const { data: daySchedule } = useGetWeekScheduleQuery(
    {
      branchId: effectiveBranchId,
      dateFrom: day!,
      dateTo: day!,
    },
    { skip: !effectiveBranchId || !day },
  );

  const employees = employeesData?.data ?? [];
  const rows = data?.data ?? [];
  const dayItems = daySchedule?.items ?? [];

  const employeeSlots = useMemo(
    () => dayItems.filter((i) => i.employeeId === employeeId),
    [dayItems, employeeId],
  );

  const typeOptions = useMemo(() => {
    const catalog = leaveTypes ?? [];
    const hasSwap = catalog.some((c) => c.code === "SWAP");
    const base = catalog.filter((c) => LEAVE_KINDS.has(c.code));
    if (hasSwap) {
      return [...base, ...catalog.filter((c) => c.code === "SWAP")];
    }
    return [...base, { code: "SWAP", displayAs: "Đổi ca", value: null, description: null, sequence: 99 }];
  }, [leaveTypes]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!effectiveBranchId) return;
    setFormError("");
    try {
      if (isSwap) {
        if (!scheduleIdA || !scheduleIdB) {
          setFormError("Chọn đủ hai ca để đổi.");
          return;
        }
        await exchangeSchedules({
          scheduleIdA,
          scheduleIdB,
          note: note || null,
        }).unwrap();
        setScheduleIdA("");
        setScheduleIdB("");
      } else {
        if (!employeeId || !workDate || !shiftId) {
          setFormError("Chọn nhân viên, ngày và ca đã xếp.");
          return;
        }
        await createLeave({
          branchId: effectiveBranchId,
          employeeId,
          shiftId,
          leaveType: adjustType,
          workDate,
          fromTime: fromTime || null,
          toTime: toTime || null,
          note: note || null,
        }).unwrap();
        setShiftId("");
        setFromTime("");
        setToTime("");
      }
      setNote("");
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    }
  }

  function typeLabel(code: string) {
    return typeOptions.find((c) => c.code === code)?.displayAs ?? code;
  }

  function slotLabel(item: (typeof dayItems)[number]) {
    return `${item.employeeCode} · ${item.shiftName} (${item.shiftStart}–${item.shiftEnd}) · ${item.workDate}`;
  }

  const saving = createState.isLoading || exchangeState.isLoading;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Điều chỉnh ca làm việc</h1>
      <p className="text-sm text-[var(--muted)]">
        Nghỉ / đi muộn / về sớm theo ca đã xếp, hoặc đổi ca giữa hai nhân viên. Không duyệt.
      </p>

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

      <form
        onSubmit={onSubmit}
        className="grid gap-3 rounded-lg border border-[var(--border)] bg-white p-4 sm:grid-cols-2"
      >
        <div>
          <Label>Loại điều chỉnh</Label>
          <select
            className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
            value={adjustType}
            onChange={(e) => {
              setAdjustType(e.target.value);
              setShiftId("");
              setScheduleIdA("");
              setScheduleIdB("");
            }}
          >
            {typeOptions.map((c) => (
              <option key={c.code} value={c.code}>
                {c.displayAs}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label>Ngày</Label>
          <Input
            type="date"
            value={workDate}
            onChange={(e) => {
              setWorkDate(e.target.value);
              setShiftId("");
              setScheduleIdA("");
              setScheduleIdB("");
            }}
            required
          />
        </div>

        {!isSwap ? (
          <>
            <div>
              <Label>Nhân viên</Label>
              <select
                className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
                value={employeeId}
                onChange={(e) => {
                  setEmployeeId(e.target.value);
                  setShiftId("");
                }}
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
            <div>
              <Label>Ca đã xếp</Label>
              <select
                className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
                value={shiftId}
                onChange={(e) => setShiftId(e.target.value)}
                required
                disabled={!workDate || !employeeId}
              >
                <option value="">—</option>
                {employeeSlots.map((s) => (
                  <option key={s.id} value={s.shiftId}>
                    {s.shiftName} ({s.shiftStart}–{s.shiftEnd})
                  </option>
                ))}
              </select>
              {workDate && employeeId && employeeSlots.length === 0 ? (
                <p className="mt-1 text-xs text-amber-700">NV chưa có ca trong ngày này.</p>
              ) : null}
            </div>
            {adjustType === "LATE" || adjustType === "EARLY" ? (
              <div className="grid grid-cols-2 gap-2 sm:col-span-2">
                <div>
                  <Label>Từ giờ</Label>
                  <Input type="time" value={fromTime} onChange={(e) => setFromTime(e.target.value)} />
                </div>
                <div>
                  <Label>Đến giờ</Label>
                  <Input type="time" value={toTime} onChange={(e) => setToTime(e.target.value)} />
                </div>
              </div>
            ) : null}
          </>
        ) : (
          <>
            <div>
              <Label>Ca nhân viên 1</Label>
              <select
                className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
                value={scheduleIdA}
                onChange={(e) => setScheduleIdA(e.target.value)}
                required
                disabled={!workDate}
              >
                <option value="">—</option>
                {dayItems
                  .filter((i) => i.id !== scheduleIdB)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {slotLabel(s)}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <Label>Ca nhân viên 2</Label>
              <select
                className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
                value={scheduleIdB}
                onChange={(e) => setScheduleIdB(e.target.value)}
                required
                disabled={!workDate}
              >
                <option value="">—</option>
                {dayItems
                  .filter((i) => i.id !== scheduleIdA)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {slotLabel(s)}
                    </option>
                  ))}
              </select>
            </div>
            {workDate && dayItems.length < 2 ? (
              <p className="sm:col-span-2 text-xs text-amber-700">
                Cần ít nhất hai ca đã xếp trong ngày để đổi.
              </p>
            ) : null}
          </>
        )}

        <div className="sm:col-span-2">
          <Label>Ghi chú</Label>
          <Input value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
        {formError ? <p className="sm:col-span-2 text-sm text-red-600">{formError}</p> : null}
        <div>
          <Button type="submit" disabled={saving}>
            {isSwap ? "Đổi ca" : "Ghi điều chỉnh"}
          </Button>
        </div>
      </form>

      <h2 className="text-base font-medium">Nghỉ / muộn / sớm gần đây</h2>
      {isLoading ? <p className="text-sm text-[var(--muted)]">Đang tải…</p> : null}
      {error ? <p className="text-sm text-red-600">{getApiErrorMessage(error)}</p> : null}

      <div className="overflow-x-auto rounded-lg border border-[var(--border)] bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-[var(--page)] text-left">
            <tr>
              <th className="px-3 py-2">Ngày</th>
              <th className="px-3 py-2">NV</th>
              <th className="px-3 py-2">Ca</th>
              <th className="px-3 py-2">Loại</th>
              <th className="px-3 py-2">Giờ</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-[var(--border)]">
                <td className="px-3 py-2">{row.workDate}</td>
                <td className="px-3 py-2">
                  {row.employeeCode} — {row.employeeName}
                </td>
                <td className="px-3 py-2">
                  {row.shiftName
                    ? `${row.shiftName}${row.shiftStart && row.shiftEnd ? ` (${row.shiftStart}–${row.shiftEnd})` : ""}`
                    : "—"}
                </td>
                <td className="px-3 py-2">{typeLabel(row.leaveType)}</td>
                <td className="px-3 py-2">
                  {row.fromTime || row.toTime
                    ? `${row.fromTime ?? "—"} → ${row.toTime ?? "—"}`
                    : "—"}
                </td>
                <td className="px-3 py-2 text-right">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={removeState.isLoading}
                    onClick={() => removeLeave(row.id)}
                  >
                    Xóa
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
