"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/network-error";
import { useMeQuery } from "@/store/features/auth/authApi";
import {
  useConfirmDetectionMutation,
  useCreateDetectionMutation,
  useListCamerasQuery,
  useListDetectionsQuery,
  useListRulesQuery,
} from "@/store/features/camera/cameraApi";
import type { ActionDetectionDto } from "@/types/response/camera";

const LEVELS = [
  { value: "", label: "Giữ mức quy tắc" },
  { value: "NORMAL", label: "Bình thường" },
  { value: "WATCH", label: "Cần chú ý" },
  { value: "VERIFY", label: "Cần xác minh" },
  { value: "INTERVENE", label: "Cần can thiệp" },
];

function statusLabel(code: string) {
  if (code === "PENDING") return "Chờ xác nhận";
  if (code === "CONFIRMED") return "Đã xác nhận";
  if (code === "ADJUSTED") return "Đã chỉnh";
  return code;
}

export function ConfirmationsPage() {
  const { data: me } = useMeQuery();
  const canCreate = Boolean(me?.permissions?.find((x) => x.code === "CAM_CONFIRM")?.create);
  const canUpdate = Boolean(me?.permissions?.find((x) => x.code === "CAM_CONFIRM")?.update);
  const { data: rulesData } = useListRulesQuery({ pageNum: 1, pageSize: 50, status: "ACT" });
  const { data: camerasData } = useListCamerasQuery({ pageNum: 1, pageSize: 50, status: "ACT" });
  const { data, isLoading, error } = useListDetectionsQuery({ pageNum: 1, pageSize: 50 });
  const [createDet, createState] = useCreateDetectionMutation();
  const [confirmDet, confirmState] = useConfirmDetectionMutation();
  const [ruleId, setRuleId] = useState("");
  const [cameraId, setCameraId] = useState("");
  const [observedDuration, setObservedDuration] = useState("");
  const [observedFrequency, setObservedFrequency] = useState("");
  const [formError, setFormError] = useState("");
  const [adjusting, setAdjusting] = useState<ActionDetectionDto | null>(null);
  const [adjDuration, setAdjDuration] = useState("");
  const [adjFrequency, setAdjFrequency] = useState("");
  const [adjLevel, setAdjLevel] = useState("");
  const [applyToRule, setApplyToRule] = useState(true);

  const rules = rulesData?.data ?? [];
  const cameras = camerasData?.data ?? [];
  const rows = data?.data ?? [];

  async function onRecord(e: React.FormEvent) {
    e.preventDefault();
    if (!canCreate) return;
    setFormError("");
    try {
      await createDet({
        ruleId: Number(ruleId),
        cameraId: cameraId ? Number(cameraId) : null,
        observedDurationMinutes: observedDuration.trim() ? Number(observedDuration) : null,
        observedFrequencyCount: observedFrequency.trim() ? Number(observedFrequency) : null,
      }).unwrap();
      setObservedDuration("");
      setObservedFrequency("");
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    }
  }

  async function onKeep(id: string) {
    setFormError("");
    try {
      await confirmDet({ id, body: { applyToRule: false } }).unwrap();
      if (adjusting?.id === id) setAdjusting(null);
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    }
  }

  async function onAdjust(e: React.FormEvent) {
    e.preventDefault();
    if (!adjusting) return;
    setFormError("");
    try {
      await confirmDet({
        id: adjusting.id,
        body: {
          applyToRule,
          durationMinutes: adjDuration.trim() ? Number(adjDuration) : null,
          frequencyCount: adjFrequency.trim() ? Number(adjFrequency) : null,
          attentionLevel: adjLevel
            ? (adjLevel as "NORMAL" | "WATCH" | "VERIFY" | "INTERVENE")
            : null,
        },
      }).unwrap();
      setAdjusting(null);
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Xác nhận phát hiện</h1>
      <p className="text-sm text-[var(--muted)]">
        Quy tắc kiểu hỏi lại sẽ nằm chờ ở đây. Ghi nhận bên dưới dùng khi chưa có AI thật.
      </p>

      {canCreate ? (
        <form onSubmit={onRecord} className="grid gap-3 rounded-lg border border-[var(--border)] bg-white p-4 sm:grid-cols-2">
          <div>
            <Label>Quy tắc</Label>
            <select
              className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
              value={ruleId}
              onChange={(e) => setRuleId(e.target.value)}
              required
            >
              <option value="">Chọn quy tắc</option>
              {rules.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.labelName} · {r.branchName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label>Camera</Label>
            <select
              className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
              value={cameraId}
              onChange={(e) => setCameraId(e.target.value)}
            >
              <option value="">Không chọn</option>
              {cameras.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label>Thời lượng quan sát (phút)</Label>
            <Input
              type="number"
              min={1}
              value={observedDuration}
              onChange={(e) => setObservedDuration(e.target.value)}
            />
          </div>
          <div>
            <Label>Số lần quan sát</Label>
            <Input
              type="number"
              min={1}
              value={observedFrequency}
              onChange={(e) => setObservedFrequency(e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={createState.isLoading}>
              Ghi nhận phát hiện
            </Button>
          </div>
        </form>
      ) : null}

      {adjusting && canUpdate ? (
        <form onSubmit={onAdjust} className="grid gap-3 rounded-lg border border-[var(--border)] bg-white p-4 sm:grid-cols-2">
          <p className="sm:col-span-2 text-sm">
            Chỉnh quy tắc cho: <strong>{adjusting.labelName}</strong>
          </p>
          <div>
            <Label>Thời lượng mới (phút)</Label>
            <Input type="number" min={1} value={adjDuration} onChange={(e) => setAdjDuration(e.target.value)} />
          </div>
          <div>
            <Label>Số lần mới</Label>
            <Input type="number" min={1} value={adjFrequency} onChange={(e) => setAdjFrequency(e.target.value)} />
          </div>
          <div>
            <Label>Mức chú ý</Label>
            <select
              className="h-9 w-full rounded-md border border-[var(--border)] px-3 text-sm"
              value={adjLevel}
              onChange={(e) => setAdjLevel(e.target.value)}
            >
              {LEVELS.map((x) => (
                <option key={x.value} value={x.value}>
                  {x.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end gap-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={applyToRule}
                onChange={(e) => setApplyToRule(e.target.checked)}
              />
              Ghi lại vào quy tắc
            </label>
          </div>
          <div className="sm:col-span-2 flex gap-2">
            <Button type="submit" disabled={confirmState.isLoading}>
              Lưu chỉnh
            </Button>
            <Button type="button" variant="outline" onClick={() => setAdjusting(null)}>
              Hủy
            </Button>
          </div>
        </form>
      ) : null}

      {formError ? <p className="text-sm text-red-600">{formError}</p> : null}
      {isLoading ? <p className="text-sm text-[var(--muted)]">Đang tải…</p> : null}
      {error ? <p className="text-sm text-red-600">{getApiErrorMessage(error)}</p> : null}

      <div className="overflow-x-auto rounded-lg border border-[var(--border)] bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-[var(--page)] text-left">
            <tr>
              <th className="px-3 py-2">Nhãn</th>
              <th className="px-3 py-2">Camera</th>
              <th className="px-3 py-2">Quan sát</th>
              <th className="px-3 py-2">Quy tắc</th>
              <th className="px-3 py-2">Trạng thái</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-[var(--border)]">
                <td className="px-3 py-2">{row.labelName}</td>
                <td className="px-3 py-2">{row.cameraName ?? "—"}</td>
                <td className="px-3 py-2">
                  {row.observedDurationMinutes != null ? `${row.observedDurationMinutes} phút` : "—"}
                  {row.observedFrequencyCount != null ? ` · ${row.observedFrequencyCount} lần` : ""}
                </td>
                <td className="px-3 py-2">
                  {row.ruleDurationMinutes != null ? `${row.ruleDurationMinutes} phút` : "—"}
                  {row.ruleFrequencyCount != null ? ` · ${row.ruleFrequencyCount} lần` : ""}
                </td>
                <td className="px-3 py-2">{statusLabel(row.status)}</td>
                <td className="px-3 py-2 text-right space-x-2">
                  {canUpdate && row.status === "PENDING" ? (
                    <>
                      <Button type="button" size="sm" onClick={() => onKeep(row.id)}>
                        Giữ nhãn
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setAdjusting(row);
                          setAdjDuration(row.ruleDurationMinutes != null ? String(row.ruleDurationMinutes) : "");
                          setAdjFrequency(row.ruleFrequencyCount != null ? String(row.ruleFrequencyCount) : "");
                          setAdjLevel("");
                          setApplyToRule(true);
                        }}
                      >
                        Chỉnh
                      </Button>
                    </>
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
