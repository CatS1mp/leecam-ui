"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/network-error";
import { useListRolesQuery, useUpdateRoleMutation } from "@/store/features/org/orgApi";
import type { RoleDto } from "@/types/response/org";

export function RolesPage() {
  const { data, isLoading, error } = useListRolesQuery({ pageNum: 1, pageSize: 50 });
  const [updateRole, updateState] = useUpdateRoleMutation();
  const [editing, setEditing] = useState<RoleDto | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"ACT" | "INA">("ACT");
  const [formError, setFormError] = useState("");

  function openEdit(row: RoleDto) {
    setEditing(row);
    setName(row.name);
    setDescription(row.description ?? "");
    setStatus(row.status === "INA" ? "INA" : "ACT");
    setFormError("");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setFormError("");
    try {
      await updateRole({
        id: editing.id,
        body: { name: name.trim(), description: description.trim() || null, status },
      }).unwrap();
      setEditing(null);
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    }
  }

  const rows = data?.data ?? [];

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Vai trò</h1>
      <p className="text-sm text-[var(--muted)]">
        GĐ1 dùng 3 vai trò hệ thống. Có thể sửa tên/mô tả; không xóa.
      </p>

      {editing ? (
        <form onSubmit={onSubmit} className="grid gap-3 rounded-lg border border-[var(--border)] bg-white p-4 sm:grid-cols-2">
          <div>
            <Label>Mã</Label>
            <Input value={editing.code} disabled />
          </div>
          <div>
            <Label>Tên</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="sm:col-span-2">
            <Label>Mô tả</Label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div>
            <Label>Trạng thái</Label>
            <select
              className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
              value={status}
              onChange={(e) => setStatus(e.target.value as "ACT" | "INA")}
              disabled={editing.isSystemRole}
            >
              <option value="ACT">Đang dùng</option>
              <option value="INA">Ngừng</option>
            </select>
          </div>
          {formError ? <p className="sm:col-span-2 text-sm text-red-600">{formError}</p> : null}
          <div className="sm:col-span-2 flex gap-2">
            <Button type="submit" disabled={updateState.isLoading}>
              Lưu
            </Button>
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Hủy
            </Button>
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
              <th className="px-3 py-2">Tên</th>
              <th className="px-3 py-2">Hệ thống</th>
              <th className="px-3 py-2">TT</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-[var(--border)]">
                <td className="px-3 py-2">{row.code}</td>
                <td className="px-3 py-2">{row.name}</td>
                <td className="px-3 py-2">{row.isSystemRole ? "Có" : "Không"}</td>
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
