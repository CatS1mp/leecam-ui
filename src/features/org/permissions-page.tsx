"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/network-error";
import {
  useGetRolePermissionsQuery,
  useListRolesQuery,
  useSaveRolePermissionsMutation,
} from "@/store/features/org/orgApi";
import type { PermissionGrantDto } from "@/types/response/org";

type Flag = "create" | "read" | "update" | "delete" | "configure";

export function PermissionsPage() {
  const { data: rolesData } = useListRolesQuery({ pageNum: 1, pageSize: 50, status: "ACT" });
  const roles = rolesData?.data ?? [];
  const [roleId, setRoleId] = useState("");
  const { data, isFetching, error } = useGetRolePermissionsQuery(roleId, { skip: !roleId });
  const [save, saveState] = useSaveRolePermissionsMutation();
  const [items, setItems] = useState<PermissionGrantDto[]>([]);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!roleId && roles[0]?.id) setRoleId(roles[0].id);
  }, [roles, roleId]);

  useEffect(() => {
    if (data?.items) setItems(data.items.map((i) => ({ ...i })));
  }, [data]);

  function toggle(functionId: string, flag: Flag) {
    setItems((prev) =>
      prev.map((row) =>
        row.functionId === functionId ? { ...row, [flag]: !row[flag] } : row,
      ),
    );
  }

  async function onSave() {
    if (!roleId) return;
    setFormError("");
    try {
      await save({
        roleId,
        body: {
          items: items.map((i) => ({
            functionId: Number(i.functionId),
            create: i.create,
            read: i.read,
            update: i.update,
            delete: i.delete,
            configure: i.configure,
          })),
        },
      }).unwrap();
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Phân quyền</h1>
      <div className="max-w-sm">
        <Label>Vai trò</Label>
        <select
          className="mt-1 h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
          value={roleId}
          onChange={(e) => setRoleId(e.target.value)}
        >
          {roles.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </div>

      {isFetching ? <p className="text-sm text-[var(--muted)]">Đang tải…</p> : null}
      {error ? <p className="text-sm text-red-600">{getApiErrorMessage(error)}</p> : null}
      {formError ? <p className="text-sm text-red-600">{formError}</p> : null}

      <div className="overflow-x-auto rounded-lg border border-[var(--border)] bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-[var(--page)] text-left">
            <tr>
              <th className="px-3 py-2">Chức năng</th>
              <th className="px-3 py-2">C</th>
              <th className="px-3 py-2">R</th>
              <th className="px-3 py-2">U</th>
              <th className="px-3 py-2">D</th>
              <th className="px-3 py-2">Cfg</th>
            </tr>
          </thead>
          <tbody>
            {items.map((row) => (
              <tr key={row.functionId} className="border-t border-[var(--border)]">
                <td className="px-3 py-2">
                  <span className={row.level === 1 ? "font-medium" : "pl-3"}>
                    {row.name}
                    <span className="ml-2 text-xs text-[var(--muted)]">{row.code}</span>
                  </span>
                </td>
                {(["create", "read", "update", "delete", "configure"] as Flag[]).map((flag) => (
                  <td key={flag} className="px-3 py-2">
                    <input
                      type="checkbox"
                      checked={row[flag]}
                      onChange={() => toggle(row.functionId, flag)}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Button type="button" onClick={onSave} disabled={!roleId || saveState.isLoading}>
        Lưu phân quyền
      </Button>
    </div>
  );
}
