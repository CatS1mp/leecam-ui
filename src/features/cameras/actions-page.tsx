"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/network-error";
import { useMeQuery } from "@/store/features/auth/authApi";
import {
  useCreateRuleMutation,
  useDeleteRuleMutation,
  useListLabelsQuery,
  useListRulesQuery,
  useUpdateRuleMutation,
} from "@/store/features/camera/cameraApi";
import { useListBranchesQuery } from "@/store/features/org/orgApi";
import type { RuleSaveRequest } from "@/types/request/camera";
import type { ActionRuleDto } from "@/types/response/camera";

type FormState = {
  labelId: string;
  branchId: string;
  durationMinutes: string;
  frequencyCount: string;
  attentionLevel: RuleSaveRequest["attentionLevel"];
  applyMode: RuleSaveRequest["applyMode"];
  status: "ACT" | "INA";
};

const empty: FormState = {
  labelId: "",
  branchId: "",
  durationMinutes: "",
  frequencyCount: "",
  attentionLevel: "WATCH",
  applyMode: "CONFIRM",
  status: "ACT",
};

const LEVELS: { value: RuleSaveRequest["attentionLevel"]; label: string }[] = [
  { value: "NORMAL", label: "Bình thường" },
  { value: "WATCH", label: "Cần chú ý" },
  { value: "VERIFY", label: "Cần xác minh" },
  { value: "INTERVENE", label: "Cần can thiệp" },
];

function levelLabel(code: string) {
  return LEVELS.find((x) => x.value === code)?.label ?? code;
}

function can(permissions: { code: string; create?: boolean; update?: boolean; delete?: boolean }[] | undefined, key: "create" | "update" | "delete") {
  const p = permissions?.find((x) => x.code === "CAM_ACTION");
  return Boolean(p?.[key]);
}

export function ActionsPage() {
  const { data: me } = useMeQuery();
  const canCreate = can(me?.permissions, "create");
  const canUpdate = can(me?.permissions, "update");
  const canDelete = can(me?.permissions, "delete");
  const { data: labelsData } = useListLabelsQuery({ pageNum: 1, pageSize: 50, status: "ACT" });
  const { data: branchesData } = useListBranchesQuery({ pageNum: 1, pageSize: 50, status: "ACT" });
  const { data, isLoading, error } = useListRulesQuery({ pageNum: 1, pageSize: 50 });
  const [createRule, createState] = useCreateRuleMutation();
  const [updateRule, updateState] = useUpdateRuleMutation();
  const [deleteRule, deleteState] = useDeleteRuleMutation();
  const [editing, setEditing] = useState<ActionRuleDto | null>(null);
  const [form, setForm] = useState(empty);
  const [formError, setFormError] = useState("");

  const labels = labelsData?.data ?? [];
  const branches = branchesData?.data ?? [];
  const rows = data?.data ?? [];
  const writable = canCreate || canUpdate;

  function openCreate() {
    setEditing(null);
    setForm({
      ...empty,
      labelId: labels[0]?.id ?? "",
      branchId: branches[0]?.id ?? "",
    });
    setFormError("");
  }

  function openEdit(row: ActionRuleDto) {
    setEditing(row);
    setForm({
      labelId: row.labelId,
      branchId: row.branchId,
      durationMinutes: row.durationMinutes != null ? String(row.durationMinutes) : "",
      frequencyCount: row.frequencyCount != null ? String(row.frequencyCount) : "",
      attentionLevel: (LEVELS.find((x) => x.value === row.attentionLevel)?.value ?? "WATCH"),
      applyMode: row.applyMode === "IMMEDIATE" ? "IMMEDIATE" : "CONFIRM",
      status: row.status === "INA" ? "INA" : "ACT",
    });
    setFormError("");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!writable) return;
    setFormError("");
    const duration = form.durationMinutes.trim() ? Number(form.durationMinutes) : null;
    const frequency = form.frequencyCount.trim() ? Number(form.frequencyCount) : null;
    const body: RuleSaveRequest = {
      labelId: Number(form.labelId),
      branchId: Number(form.branchId),
      durationMinutes: duration,
      frequencyCount: frequency,
      attentionLevel: form.attentionLevel,
      applyMode: form.applyMode,
      status: form.status,
    };
    try {
      if (editing) {
        await updateRule({ id: editing.id, body }).unwrap();
      } else {
        await createRule(body).unwrap();
      }
      openCreate();
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    }
  }

  async function onDelete(id: string) {
    setFormError("");
    try {
      await deleteRule(id).unwrap();
      if (editing?.id === id) openCreate();
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Quy tắc hành động</h1>
        {canCreate ? (
          <Button type="button" onClick={openCreate}>
            Thêm quy tắc
          </Button>
        ) : null}
      </div>

      {writable ? (
        <form onSubmit={onSubmit} className="grid gap-3 rounded-lg border border-[var(--border)] bg-white p-4 sm:grid-cols-2">
          <div>
            <Label>Nhãn</Label>
            <select
              className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
              value={form.labelId}
              onChange={(e) => setForm({ ...form, labelId: e.target.value })}
              required
            >
              {labels.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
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
            <Label>Thời lượng tối thiểu (phút)</Label>
            <Input
              type="number"
              min={1}
              value={form.durationMinutes}
              onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
            />
          </div>
          <div>
            <Label>Số lần tối thiểu / ca</Label>
            <Input
              type="number"
              min={1}
              value={form.frequencyCount}
              onChange={(e) => setForm({ ...form, frequencyCount: e.target.value })}
            />
          </div>
          <div>
            <Label>Mức chú ý</Label>
            <select
              className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
              value={form.attentionLevel}
              onChange={(e) =>
                setForm({ ...form, attentionLevel: e.target.value as FormState["attentionLevel"] })
              }
            >
              {LEVELS.map((x) => (
                <option key={x.value} value={x.value}>
                  {x.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label>Cách áp dụng</Label>
            <select
              className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
              value={form.applyMode}
              onChange={(e) => setForm({ ...form, applyMode: e.target.value as FormState["applyMode"] })}
            >
              <option value="IMMEDIATE">Áp dụng luôn</option>
              <option value="CONFIRM">Hỏi lại khi bắt được</option>
            </select>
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
              <th className="px-3 py-2">Nhãn</th>
              <th className="px-3 py-2">Chi nhánh</th>
              <th className="px-3 py-2">Thời lượng</th>
              <th className="px-3 py-2">Số lần</th>
              <th className="px-3 py-2">Mức</th>
              <th className="px-3 py-2">Áp dụng</th>
              <th className="px-3 py-2">Trạng thái</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-[var(--border)]">
                <td className="px-3 py-2">{row.labelName}</td>
                <td className="px-3 py-2">{row.branchName}</td>
                <td className="px-3 py-2">{row.durationMinutes ?? "—"}</td>
                <td className="px-3 py-2">{row.frequencyCount ?? "—"}</td>
                <td className="px-3 py-2">{levelLabel(row.attentionLevel)}</td>
                <td className="px-3 py-2">{row.applyMode === "IMMEDIATE" ? "Luôn" : "Hỏi lại"}</td>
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
