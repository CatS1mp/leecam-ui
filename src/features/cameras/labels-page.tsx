"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/network-error";
import { useMeQuery } from "@/store/features/auth/authApi";
import {
  useCreateLabelMutation,
  useDeleteLabelMutation,
  useListLabelsQuery,
  useUpdateLabelMutation,
} from "@/store/features/camera/cameraApi";
import type { ActionLabelDto } from "@/types/response/camera";

type FormState = {
  code: string;
  name: string;
  description: string;
  status: "ACT" | "INA";
};

const empty: FormState = { code: "", name: "", description: "", status: "ACT" };

function can(permissions: { code: string; create?: boolean; update?: boolean; delete?: boolean }[] | undefined, key: "create" | "update" | "delete") {
  const p = permissions?.find((x) => x.code === "CAM_LABEL");
  return Boolean(p?.[key]);
}

export function LabelsPage() {
  const { data: me } = useMeQuery();
  const canCreate = can(me?.permissions, "create");
  const canUpdate = can(me?.permissions, "update");
  const canDelete = can(me?.permissions, "delete");
  const { data, isLoading, error } = useListLabelsQuery({ pageNum: 1, pageSize: 50 });
  const [createLabel, createState] = useCreateLabelMutation();
  const [updateLabel, updateState] = useUpdateLabelMutation();
  const [deleteLabel, deleteState] = useDeleteLabelMutation();
  const [editing, setEditing] = useState<ActionLabelDto | null>(null);
  const [form, setForm] = useState(empty);
  const [formError, setFormError] = useState("");
  const rows = data?.data ?? [];
  const writable = canCreate || canUpdate;

  function openCreate() {
    setEditing(null);
    setForm(empty);
    setFormError("");
  }

  function openEdit(row: ActionLabelDto) {
    setEditing(row);
    setForm({
      code: row.code,
      name: row.name,
      description: row.description ?? "",
      status: row.status === "INA" ? "INA" : "ACT",
    });
    setFormError("");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!writable) return;
    setFormError("");
    const body = {
      code: form.code.trim(),
      name: form.name.trim(),
      description: form.description.trim() || null,
      status: form.status,
    };
    try {
      if (editing) {
        await updateLabel({ id: editing.id, body }).unwrap();
      } else {
        await createLabel(body).unwrap();
      }
      openCreate();
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    }
  }

  async function onDelete(id: string) {
    setFormError("");
    try {
      await deleteLabel(id).unwrap();
      if (editing?.id === id) openCreate();
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Nhãn hành động</h1>
        {canCreate ? (
          <Button type="button" onClick={openCreate}>
            Thêm nhãn
          </Button>
        ) : null}
      </div>
      <p className="text-sm text-[var(--muted)]">
        Cách định nghĩa nhãn (tiêu chí nhận diện từ hình) chưa chốt — hiện chỉ quản lý mã và tên.
      </p>

      {writable ? (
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
            <Label>Mô tả</Label>
            <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <Label>Trạng thái</Label>
            <select
              className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as "ACT" | "INA" })}
            >
              <option value="ACT">Đang dùng</option>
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
      ) : null}

      {isLoading ? <p className="text-sm text-[var(--muted)]">Đang tải…</p> : null}
      {error ? <p className="text-sm text-red-600">{getApiErrorMessage(error)}</p> : null}

      <div className="overflow-x-auto rounded-lg border border-[var(--border)] bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-[var(--page)] text-left">
            <tr>
              <th className="px-3 py-2">Mã</th>
              <th className="px-3 py-2">Tên</th>
              <th className="px-3 py-2">Mô tả</th>
              <th className="px-3 py-2">Trạng thái</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-[var(--border)]">
                <td className="px-3 py-2">{row.code}</td>
                <td className="px-3 py-2">{row.name}</td>
                <td className="px-3 py-2">{row.description ?? "—"}</td>
                <td className="px-3 py-2">{row.status === "ACT" ? "Đang dùng" : "Ngừng"}</td>
                <td className="px-3 py-2 text-right space-x-2">
                  {canUpdate ? (
                    <Button type="button" variant="outline" size="sm" onClick={() => openEdit(row)}>
                      Sửa
                    </Button>
                  ) : null}
                  {canDelete ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={deleteState.isLoading}
                      onClick={() => onDelete(row.id)}
                    >
                      Xóa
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
