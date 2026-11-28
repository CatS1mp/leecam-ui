"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/network-error";
import {
  useCreateAccountMutation,
  useListAccountsQuery,
  useListBranchesQuery,
  useListRolesQuery,
  useUpdateAccountMutation,
} from "@/store/features/org/orgApi";
import type { AccountDto } from "@/types/response/org";

type FormState = {
  email: string;
  password: string;
  fullName: string;
  status: "ACT" | "INA";
  roleId: string;
  scopeType: "ALL" | "BRANCH";
  branchIds: string[];
};

const empty: FormState = {
  email: "",
  password: "",
  fullName: "",
  status: "ACT",
  roleId: "",
  scopeType: "ALL",
  branchIds: [],
};

export function AccountsPage() {
  const { data, isLoading, error } = useListAccountsQuery({ pageNum: 1, pageSize: 50 });
  const { data: rolesData } = useListRolesQuery({ pageNum: 1, pageSize: 50, status: "ACT" });
  const { data: branchesData } = useListBranchesQuery({ pageNum: 1, pageSize: 50, status: "ACT" });
  const [createAccount, createState] = useCreateAccountMutation();
  const [updateAccount, updateState] = useUpdateAccountMutation();
  const [editing, setEditing] = useState<AccountDto | null>(null);
  const [form, setForm] = useState<FormState>(empty);
  const [formError, setFormError] = useState("");

  const roles = rolesData?.data ?? [];
  const branches = branchesData?.data ?? [];
  const defaultRoleId = useMemo(() => roles[0]?.id ?? "", [roles]);

  function openCreate() {
    setEditing(null);
    setForm({ ...empty, roleId: defaultRoleId });
    setFormError("");
  }

  function openEdit(row: AccountDto) {
    setEditing(row);
    setForm({
      email: row.email,
      password: "",
      fullName: row.fullName,
      status: row.status === "INA" ? "INA" : "ACT",
      roleId: row.roleId ?? defaultRoleId,
      scopeType: row.scopeType,
      branchIds: row.branchIds,
    });
    setFormError("");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    if (!form.roleId) {
      setFormError("Chọn vai trò.");
      return;
    }
    const body = {
      fullName: form.fullName.trim(),
      status: form.status,
      roleId: Number(form.roleId),
      scopeType: form.scopeType,
      branchIds: form.scopeType === "BRANCH" ? form.branchIds.map(Number) : [],
      ...(editing
        ? { password: form.password || undefined }
        : { email: form.email.trim(), password: form.password }),
    };
    try {
      if (editing) {
        await updateAccount({ id: editing.id, body }).unwrap();
      } else {
        if (!form.password) {
          setFormError("Nhập mật khẩu.");
          return;
        }
        await createAccount(body).unwrap();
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
        <h1 className="text-xl font-semibold">Tài khoản</h1>
        <Button type="button" onClick={openCreate}>
          Thêm tài khoản
        </Button>
      </div>

      <form onSubmit={onSubmit} className="grid gap-3 rounded-lg border border-[var(--border)] bg-white p-4 sm:grid-cols-2">
        <div>
          <Label>Email</Label>
          <Input
            type="email"
            value={form.email}
            disabled={Boolean(editing)}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required={!editing}
          />
        </div>
        <div>
          <Label>{editing ? "Mật khẩu mới (tuỳ chọn)" : "Mật khẩu"}</Label>
          <Input
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required={!editing}
          />
        </div>
        <div>
          <Label>Họ tên</Label>
          <Input
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            required
          />
        </div>
        <div>
          <Label>Vai trò</Label>
          <select
            className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
            value={form.roleId}
            onChange={(e) => setForm({ ...form, roleId: e.target.value })}
            required
          >
            <option value="">— Chọn —</option>
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label>Phạm vi</Label>
          <select
            className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
            value={form.scopeType}
            onChange={(e) =>
              setForm({
                ...form,
                scopeType: e.target.value as "ALL" | "BRANCH",
                branchIds: e.target.value === "ALL" ? [] : form.branchIds,
              })
            }
          >
            <option value="ALL">Tất cả chi nhánh</option>
            <option value="BRANCH">Theo chi nhánh</option>
          </select>
        </div>
        <div>
          <Label>Trạng thái</Label>
          <select
            className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as "ACT" | "INA" })}
          >
            <option value="ACT">Đang hoạt động</option>
            <option value="INA">Khóa</option>
          </select>
        </div>
        {form.scopeType === "BRANCH" ? (
          <div className="sm:col-span-2">
            <Label>Chi nhánh</Label>
            <div className="mt-2 flex flex-wrap gap-3">
              {branches.map((b) => {
                const checked = form.branchIds.includes(b.id);
                return (
                  <label key={b.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setForm({
                          ...form,
                          branchIds: checked
                            ? form.branchIds.filter((id) => id !== b.id)
                            : [...form.branchIds, b.id],
                        })
                      }
                    />
                    {b.code} — {b.name}
                  </label>
                );
              })}
            </div>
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

      {isLoading ? <p className="text-sm text-[var(--muted)]">Đang tải…</p> : null}
      {error ? <p className="text-sm text-red-600">{getApiErrorMessage(error)}</p> : null}

      <div className="overflow-x-auto rounded-lg border border-[var(--border)] bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-[var(--page)] text-left">
            <tr>
              <th className="px-3 py-2">Email</th>
              <th className="px-3 py-2">Họ tên</th>
              <th className="px-3 py-2">Vai trò</th>
              <th className="px-3 py-2">Phạm vi</th>
              <th className="px-3 py-2">TT</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-[var(--border)]">
                <td className="px-3 py-2">{row.email}</td>
                <td className="px-3 py-2">{row.fullName}</td>
                <td className="px-3 py-2">{row.roleName ?? "—"}</td>
                <td className="px-3 py-2">
                  {row.scopeType === "ALL" ? "ALL" : row.branchIds.join(", ")}
                </td>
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
