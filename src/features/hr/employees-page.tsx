"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/network-error";
import { useMeQuery } from "@/store/features/auth/authApi";
import {
  useCreateEmployeeMutation,
  useListCatalogCodesQuery,
  useListEmployeesQuery,
  useUpdateEmployeeMutation,
} from "@/store/features/hr/hrApi";
import { useListBranchesQuery } from "@/store/features/org/orgApi";
import type { EmployeeDto } from "@/types/response/hr";

type FormState = {
  fullName: string;
  email: string;
  phone: string;
  citizenId: string;
  primaryBranchId: string;
  employeeStatus: string;
  status: "ACT" | "INA";
};

const empty: FormState = {
  fullName: "",
  email: "",
  phone: "",
  citizenId: "",
  primaryBranchId: "",
  employeeStatus: "WORKING",
  status: "ACT",
};

function canWrite(permissions?: { code: string; create?: boolean; update?: boolean }[]) {
  const p = permissions?.find((x) => x.code === "HR_EMPLOYEE");
  return Boolean(p?.create || p?.update);
}

export function EmployeesPage() {
  const { data: me } = useMeQuery();
  const writable = canWrite(me?.permissions);
  const { data: statusCodes } = useListCatalogCodesQuery("EMPLOYEE_STATUS");
  const { data: branchesData } = useListBranchesQuery({ pageNum: 1, pageSize: 100, status: "ACT" });
  const { data, isLoading, error } = useListEmployeesQuery({ pageNum: 1, pageSize: 50 });
  const [createEmp, createState] = useCreateEmployeeMutation();
  const [updateEmp, updateState] = useUpdateEmployeeMutation();
  const [editing, setEditing] = useState<EmployeeDto | null>(null);
  const [form, setForm] = useState<FormState>(empty);
  const [formError, setFormError] = useState("");

  const branches = branchesData?.data ?? [];
  const rows = data?.data ?? [];

  function openCreate() {
    setEditing(null);
    setForm({
      ...empty,
      primaryBranchId: branches[0]?.id ?? "",
      employeeStatus: statusCodes?.[0]?.code ?? "WORKING",
    });
    setFormError("");
  }

  function openEdit(row: EmployeeDto) {
    setEditing(row);
    setForm({
      fullName: row.fullName,
      email: row.email ?? "",
      phone: row.phone ?? "",
      citizenId: row.citizenId ?? "",
      primaryBranchId: row.primaryBranchId,
      employeeStatus: row.employeeStatus,
      status: row.status === "INA" ? "INA" : "ACT",
    });
    setFormError("");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!writable) return;
    setFormError("");
    const body = {
      fullName: form.fullName.trim(),
      email: form.email.trim() || null,
      phone: form.phone.trim() || null,
      citizenId: form.citizenId.trim() || null,
      primaryBranchId: Number(form.primaryBranchId),
      employeeStatus: form.employeeStatus,
      status: form.status,
    };
    try {
      if (editing) {
        await updateEmp({ id: editing.id, body }).unwrap();
      } else {
        await createEmp(body).unwrap();
      }
      openCreate();
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    }
  }

  function statusLabel(code: string) {
    return statusCodes?.find((c) => c.code === code)?.displayAs ?? code;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Hồ sơ nhân viên</h1>
        {writable ? (
          <Button type="button" onClick={openCreate}>
            Thêm nhân viên
          </Button>
        ) : null}
      </div>

      {writable ? (
        <form
          onSubmit={onSubmit}
          className="grid gap-3 rounded-lg border border-[var(--border)] bg-white p-4 sm:grid-cols-2"
        >
          {editing ? (
            <div>
              <Label>Mã NV</Label>
              <Input value={editing.code} disabled />
            </div>
          ) : (
            <div className="sm:col-span-2 text-sm text-[var(--muted)]">
              Mã NV tự sinh dạng NV-YYYYMMDD-0001 khi lưu.
            </div>
          )}
          <div>
            <Label>Họ tên</Label>
            <Input
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required
            />
          </div>
          <div>
            <Label>Email</Label>
            <Input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <Label>SĐT</Label>
            <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <Label>Số CCCD</Label>
            <Input
              value={form.citizenId}
              onChange={(e) => setForm({ ...form, citizenId: e.target.value })}
            />
          </div>
          <div>
            <Label>Chi nhánh</Label>
            <select
              className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
              value={form.primaryBranchId}
              onChange={(e) => setForm({ ...form, primaryBranchId: e.target.value })}
              required
            >
              <option value="">— Chọn —</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.code} — {b.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label>Trạng thái làm việc</Label>
            <select
              className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
              value={form.employeeStatus}
              onChange={(e) => setForm({ ...form, employeeStatus: e.target.value })}
            >
              {(statusCodes ?? []).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.displayAs}
                </option>
              ))}
            </select>
          </div>
          {editing ? (
            <div>
              <Label>Hồ sơ</Label>
              <select
                className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as "ACT" | "INA" })}
              >
                <option value="ACT">Đang dùng</option>
                <option value="INA">Ngừng</option>
              </select>
            </div>
          ) : null}
          {formError ? <p className="sm:col-span-2 text-sm text-red-600">{formError}</p> : null}
          <div className="sm:col-span-2 flex gap-2">
            <Button type="submit" disabled={createState.isLoading || updateState.isLoading}>
              {editing ? "Cập nhật" : "Tạo mới"}
            </Button>
            {editing ? (
              <Button type="button" variant="outline" onClick={openCreate}>
                Hủy
              </Button>
            ) : null}
          </div>
        </form>
      ) : null}

      {isLoading ? <p className="text-sm text-[var(--muted)]">Đang tải…</p> : null}
      {error ? <p className="text-sm text-red-600">{getApiErrorMessage(error)}</p> : null}

      <div className="overflow-x-auto rounded-lg border border-[var(--border)] bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-[var(--page)] text-left">
            <tr>
              <th className="px-3 py-2">Mã</th>
              <th className="px-3 py-2">Họ tên</th>
              <th className="px-3 py-2">Email</th>
              <th className="px-3 py-2">CCCD</th>
              <th className="px-3 py-2">Chi nhánh</th>
              <th className="px-3 py-2">Trạng thái</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-[var(--border)]">
                <td className="px-3 py-2">{row.code}</td>
                <td className="px-3 py-2">{row.fullName}</td>
                <td className="px-3 py-2">{row.email ?? "—"}</td>
                <td className="px-3 py-2">{row.citizenId ?? "—"}</td>
                <td className="px-3 py-2">{row.branchCode ?? row.primaryBranchId}</td>
                <td className="px-3 py-2">{statusLabel(row.employeeStatus)}</td>
                <td className="px-3 py-2 text-right">
                  {writable ? (
                    <Button type="button" variant="outline" size="sm" onClick={() => openEdit(row)}>
                      Sửa
                    </Button>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
