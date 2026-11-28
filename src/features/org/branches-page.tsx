"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/network-error";
import {
  useCreateBranchMutation,
  useListBranchesQuery,
  useUpdateBranchMutation,
} from "@/store/features/org/orgApi";
import type { BranchDto } from "@/types/response/org";

type BranchForm = {
  code: string;
  name: string;
  address: string;
  minHeadcount: number;
  status: "ACT" | "INA";
};

const empty: BranchForm = { code: "", name: "", address: "", minHeadcount: 13, status: "ACT" };

export function BranchesPage() {
  const { data, isLoading, error } = useListBranchesQuery({ pageNum: 1, pageSize: 50 });
  const [createBranch, createState] = useCreateBranchMutation();
  const [updateBranch, updateState] = useUpdateBranchMutation();
  const [editing, setEditing] = useState<BranchDto | null>(null);
  const [form, setForm] = useState(empty);
  const [formError, setFormError] = useState("");

  function openCreate() {
    setEditing(null);
    setForm(empty);
    setFormError("");
  }

  function openEdit(row: BranchDto) {
    setEditing(row);
    setForm({
      code: row.code,
      name: row.name,
      address: row.address ?? "",
      minHeadcount: row.minHeadcount,
      status: row.status === "INA" ? "INA" : "ACT",
    });
    setFormError("");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    const body = {
      code: form.code.trim(),
      name: form.name.trim(),
      address: form.address.trim() || null,
      minHeadcount: Number(form.minHeadcount) || 13,
      status: form.status,
    };
    try {
      if (editing) {
        await updateBranch({ id: editing.id, body }).unwrap();
      } else {
        await createBranch(body).unwrap();
      }
      openCreate();
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    }
  }

  const rows = data?.data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Chi nhánh</h1>
        <Button type="button" onClick={openCreate}>
          Thêm chi nhánh
        </Button>
      </div>

      <form onSubmit={onSubmit} className="grid gap-3 rounded-lg border border-[var(--border)] bg-white p-4 sm:grid-cols-2">
        <div>
          <Label>Mã</Label>
          <Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
        </div>
        <div>
          <Label>Tên</Label>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </div>
        <div className="sm:col-span-2">
          <Label>Địa chỉ</Label>
          <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        </div>
        <div>
          <Label>Định mức quân số</Label>
          <Input
            type="number"
            min={1}
            value={form.minHeadcount}
            onChange={(e) => setForm({ ...form, minHeadcount: Number(e.target.value) })}
          />
        </div>
        <div>
          <Label>Trạng thái</Label>
          <select
            className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as "ACT" | "INA" })}
          >
            <option value="ACT">Đang hoạt động</option>
            <option value="INA">Ngừng</option>
          </select>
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

      {isLoading ? <p className="text-sm text-[var(--muted)]">Đang tải…</p> : null}
      {error ? <p className="text-sm text-red-600">{getApiErrorMessage(error)}</p> : null}

      <div className="overflow-x-auto rounded-lg border border-[var(--border)] bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-[var(--page)] text-left">
            <tr>
              <th className="px-3 py-2">Mã</th>
              <th className="px-3 py-2">Tên</th>
              <th className="px-3 py-2">Định mức</th>
              <th className="px-3 py-2">Trạng thái</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-[var(--border)]">
                <td className="px-3 py-2">{row.code}</td>
                <td className="px-3 py-2">{row.name}</td>
                <td className="px-3 py-2">{row.minHeadcount}</td>
                <td className="px-3 py-2">{row.status}</td>
                <td className="px-3 py-2 text-right">
                  <Button type="button" variant="outline" size="sm" onClick={() => openEdit(row)}>
                    Sửa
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
