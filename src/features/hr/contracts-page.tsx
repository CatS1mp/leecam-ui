"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/network-error";
import { useMeQuery } from "@/store/features/auth/authApi";
import {
  useCreateContractMutation,
  useListCatalogCodesQuery,
  useListContractsQuery,
  useListEmployeesQuery,
  useUpdateContractMutation,
} from "@/store/features/hr/hrApi";
import type { ContractDto } from "@/types/response/hr";

type FormState = {
  employeeId: string;
  contractType: string;
  contractStatus: string;
  effectiveOn: string;
  expiresOn: string;
  note: string;
};

const empty: FormState = {
  employeeId: "",
  contractType: "PROBATION",
  contractStatus: "ACTIVE",
  effectiveOn: "",
  expiresOn: "",
  note: "",
};

function canWrite(permissions?: { code: string; create?: boolean; update?: boolean }[]) {
  const p = permissions?.find((x) => x.code === "HR_CONTRACT");
  return Boolean(p?.create || p?.update);
}

export function ContractsPage() {
  const { data: me } = useMeQuery();
  const writable = canWrite(me?.permissions);
  const { data: typeCodes } = useListCatalogCodesQuery("CONTRACT_TYPE");
  const { data: statusCodes } = useListCatalogCodesQuery("CONTRACT_STATUS");
  const { data: employeesData } = useListEmployeesQuery({ pageNum: 1, pageSize: 100, status: "ACT" });
  const { data, isLoading, error } = useListContractsQuery({ pageNum: 1, pageSize: 50 });
  const [createContract, createState] = useCreateContractMutation();
  const [updateContract, updateState] = useUpdateContractMutation();
  const [editing, setEditing] = useState<ContractDto | null>(null);
  const [form, setForm] = useState<FormState>(empty);
  const [formError, setFormError] = useState("");

  const employees = employeesData?.data ?? [];
  const rows = data?.data ?? [];

  function openCreate() {
    setEditing(null);
    setForm({
      ...empty,
      employeeId: employees[0]?.id ?? "",
      contractType: typeCodes?.[0]?.code ?? "PROBATION",
      contractStatus: statusCodes?.[0]?.code ?? "ACTIVE",
    });
    setFormError("");
  }

  function openEdit(row: ContractDto) {
    setEditing(row);
    setForm({
      employeeId: row.employeeId,
      contractType: row.contractType,
      contractStatus: row.contractStatus,
      effectiveOn: row.effectiveOn,
      expiresOn: row.expiresOn ?? "",
      note: row.note ?? "",
    });
    setFormError("");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!writable) return;
    setFormError("");
    const body = {
      contractType: form.contractType,
      contractStatus: form.contractStatus,
      effectiveOn: form.effectiveOn,
      expiresOn: form.expiresOn || null,
      note: form.note.trim() || null,
      ...(editing ? {} : { employeeId: Number(form.employeeId) }),
    };
    try {
      if (editing) {
        await updateContract({ id: editing.id, body }).unwrap();
      } else {
        await createContract(body).unwrap();
      }
      openCreate();
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    }
  }

  function label(codes: { code: string; displayAs: string }[] | undefined, code: string) {
    return codes?.find((c) => c.code === code)?.displayAs ?? code;
  }

  function isExpiringSoon(expiresOn: string | null) {
    if (!expiresOn) return false;
    const end = new Date(`${expiresOn}T00:00:00`);
    const now = new Date();
    const diff = (end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 30;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Hợp đồng</h1>
        {writable ? (
          <Button type="button" onClick={openCreate}>
            Thêm hợp đồng
          </Button>
        ) : null}
      </div>

      {writable ? (
        <form
          onSubmit={onSubmit}
          className="grid gap-3 rounded-lg border border-[var(--border)] bg-white p-4 sm:grid-cols-2"
        >
          <div>
            <Label>Nhân viên</Label>
            <select
              className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
              value={form.employeeId}
              disabled={Boolean(editing)}
              onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
              required={!editing}
            >
              <option value="">— Chọn —</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.code} — {emp.fullName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label>Loại HĐ</Label>
            <select
              className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
              value={form.contractType}
              onChange={(e) => setForm({ ...form, contractType: e.target.value })}
            >
              {(typeCodes ?? []).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.displayAs}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label>Trạng thái HĐ</Label>
            <select
              className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
              value={form.contractStatus}
              onChange={(e) => setForm({ ...form, contractStatus: e.target.value })}
            >
              {(statusCodes ?? []).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.displayAs}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label>Ngày hiệu lực</Label>
            <Input
              type="date"
              value={form.effectiveOn}
              onChange={(e) => setForm({ ...form, effectiveOn: e.target.value })}
              required
            />
          </div>
          <div>
            <Label>Ngày hết hạn</Label>
            <Input
              type="date"
              value={form.expiresOn}
              onChange={(e) => setForm({ ...form, expiresOn: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <Label>Ghi chú</Label>
            <Input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
          </div>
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
              <th className="px-3 py-2">Mã NV</th>
              <th className="px-3 py-2">Họ tên</th>
              <th className="px-3 py-2">Loại</th>
              <th className="px-3 py-2">Hiệu lực</th>
              <th className="px-3 py-2">Hết hạn</th>
              <th className="px-3 py-2">Trạng thái</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-[var(--border)]">
                <td className="px-3 py-2">{row.employeeCode}</td>
                <td className="px-3 py-2">{row.employeeName}</td>
                <td className="px-3 py-2">{label(typeCodes, row.contractType)}</td>
                <td className="px-3 py-2">{row.effectiveOn}</td>
                <td className="px-3 py-2">
                  {row.expiresOn ?? "—"}
                  {isExpiringSoon(row.expiresOn) ? (
                    <span className="ml-2 text-xs font-medium text-amber-600">Sắp hết hạn</span>
                  ) : null}
                </td>
                <td className="px-3 py-2">{label(statusCodes, row.contractStatus)}</td>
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
