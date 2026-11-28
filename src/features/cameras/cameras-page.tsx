"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/network-error";
import { useMeQuery } from "@/store/features/auth/authApi";
import {
  useCreateCameraMutation,
  useDeleteCameraMutation,
  useListCamerasQuery,
  useUpdateCameraMutation,
} from "@/store/features/camera/cameraApi";
import { useListBranchesQuery } from "@/store/features/org/orgApi";
import type { CameraDto } from "@/types/response/camera";

type FormState = {
  code: string;
  name: string;
  branchId: string;
  location: string;
  streamUrl: string;
  note: string;
  status: "ACT" | "INA";
};

const empty: FormState = {
  code: "",
  name: "",
  branchId: "",
  location: "",
  streamUrl: "",
  note: "",
  status: "ACT",
};

function can(permissions: { code: string; create?: boolean; update?: boolean; delete?: boolean }[] | undefined, key: "create" | "update" | "delete") {
  const p = permissions?.find((x) => x.code === "CAM_DEVICE");
  return Boolean(p?.[key]);
}

export function CamerasPage() {
  const { data: me } = useMeQuery();
  const canCreate = can(me?.permissions, "create");
  const canUpdate = can(me?.permissions, "update");
  const canDelete = can(me?.permissions, "delete");
  const { data: branchesData } = useListBranchesQuery({ pageNum: 1, pageSize: 50, status: "ACT" });
  const { data, isLoading, error } = useListCamerasQuery({ pageNum: 1, pageSize: 50 });
  const [createCam, createState] = useCreateCameraMutation();
  const [updateCam, updateState] = useUpdateCameraMutation();
  const [deleteCam, deleteState] = useDeleteCameraMutation();
  const [editing, setEditing] = useState<CameraDto | null>(null);
  const [form, setForm] = useState(empty);
  const [formError, setFormError] = useState("");

  const branches = branchesData?.data ?? [];
  const rows = data?.data ?? [];
  const writable = canCreate || canUpdate;

  function openCreate() {
    setEditing(null);
    setForm({ ...empty, branchId: branches[0]?.id ?? "" });
    setFormError("");
  }

  function openEdit(row: CameraDto) {
    setEditing(row);
    setForm({
      code: row.code,
      name: row.name,
      branchId: row.branchId,
      location: row.location ?? "",
      streamUrl: row.streamUrl ?? "",
      note: row.note ?? "",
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
      branchId: Number(form.branchId),
      location: form.location.trim() || null,
      streamUrl: form.streamUrl.trim() || null,
      note: form.note.trim() || null,
      status: form.status,
    };
    try {
      if (editing) {
        await updateCam({ id: editing.id, body }).unwrap();
      } else {
        await createCam(body).unwrap();
      }
      openCreate();
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    }
  }

  async function onDelete(id: string) {
    setFormError("");
    try {
      await deleteCam(id).unwrap();
      if (editing?.id === id) openCreate();
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Quản lý camera</h1>
        {canCreate ? (
          <Button type="button" onClick={openCreate}>
            Thêm camera
          </Button>
        ) : null}
      </div>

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
          <div>
            <Label>Chi nhánh</Label>
            <select
              className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
              value={form.branchId}
              onChange={(e) => setForm({ ...form, branchId: e.target.value })}
              required
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label>Vị trí gắn</Label>
            <Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <Label>Địa chỉ luồng hình</Label>
            <Input value={form.streamUrl} onChange={(e) => setForm({ ...form, streamUrl: e.target.value })} />
          </div>
          <div>
            <Label>Ghi chú</Label>
            <Input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
          </div>
          <div>
            <Label>Trạng thái</Label>
            <select
              className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as "ACT" | "INA" })}
            >
              <option value="ACT">Đang chạy</option>
              <option value="INA">Tắt</option>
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
              <th className="px-3 py-2">Chi nhánh</th>
              <th className="px-3 py-2">Vị trí</th>
              <th className="px-3 py-2">Trạng thái</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-[var(--border)]">
                <td className="px-3 py-2">{row.code}</td>
                <td className="px-3 py-2">{row.name}</td>
                <td className="px-3 py-2">{row.branchName ?? row.branchCode}</td>
                <td className="px-3 py-2">{row.location ?? "—"}</td>
                <td className="px-3 py-2">{row.status === "ACT" ? "Đang chạy" : "Tắt"}</td>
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
