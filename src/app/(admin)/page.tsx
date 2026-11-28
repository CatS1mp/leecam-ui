"use client";

import Link from "next/link";

import { useGetHeadcountQuery } from "@/store/features/attendance/attendanceApi";
import { useMeQuery } from "@/store/features/auth/authApi";
import { useListContractsQuery } from "@/store/features/hr/hrApi";

export default function HomePage() {
  const { data: me } = useMeQuery();
  const roleCode = me?.roles?.[0]?.code;
  const showContracts = roleCode === "OWNER" || roleCode === "HR_ADMIN";
  const { data: expiring } = useListContractsQuery(
    { pageNum: 1, pageSize: 5, expiringWithinDays: 30, contractStatus: "ACTIVE" },
    { skip: !showContracts },
  );
  const { data: headcount = [] } = useGetHeadcountQuery();
  const scopeLabel =
    me?.scope?.type === "ALL"
      ? "Mọi chi nhánh"
      : `Chi nhánh: ${(me?.scope?.branchIds ?? []).join(", ") || "—"}`;

  const expiringItems = expiring?.data ?? [];
  const expiringTotal = expiring?.total ?? 0;
  const presentSum = headcount.reduce((s, h) => s + h.presentCount, 0);
  const scheduledSum = headcount.reduce((s, h) => s + h.scheduledCount, 0);
  const primaryBranch = headcount[0];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-[var(--foreground)]">Trang chủ</h1>
      <p className="text-sm text-[var(--muted)]">
        {me?.fullName} · {me?.roles?.[0]?.name ?? "—"} · {scopeLabel}
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-lg border border-[var(--border)] bg-white p-5">
          <p className="text-sm text-[var(--muted)]">Quân số hôm nay</p>
          <p className="mt-2 text-lg font-semibold text-[var(--primary)]">
            {presentSum} / {scheduledSum}
          </p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            {roleCode === "BRANCH_MANAGER"
              ? `Có mặt / xếp ca · định mức ${primaryBranch?.minHeadcount ?? "—"}`
              : `${headcount.length} chi nhánh · có mặt / xếp ca`}
          </p>
          {roleCode === "BRANCH_MANAGER" ? (
            <Link href="/attendance/punch" className="mt-2 inline-block text-sm text-[var(--primary)]">
              Chấm công
            </Link>
          ) : null}
          {headcount.length > 1 ? (
            <ul className="mt-2 space-y-1 text-xs text-[var(--muted)]">
              {headcount.slice(0, 4).map((h) => (
                <li key={h.branchId}>
                  {h.branchCode}: {h.presentCount}/{h.scheduledCount}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        {showContracts ? (
          <div className="rounded-lg border border-[var(--border)] bg-white p-5">
            <p className="text-sm text-[var(--muted)]">Hợp đồng sắp hết hạn (30 ngày)</p>
            <p className="mt-2 text-lg font-semibold text-[var(--primary)]">{expiringTotal}</p>
            <ul className="mt-2 space-y-1 text-xs text-[var(--muted)]">
              {expiringItems.slice(0, 3).map((c) => (
                <li key={c.id}>
                  {c.employeeCode} · hết {c.expiresOn}
                </li>
              ))}
            </ul>
            <Link href="/hr/contracts" className="mt-2 inline-block text-sm text-[var(--primary)]">
              Xem hợp đồng
            </Link>
          </div>
        ) : null}
        {roleCode === "BRANCH_MANAGER" && primaryBranch ? (
          <div className="rounded-lg border border-[var(--border)] bg-white p-5">
            <p className="text-sm text-[var(--muted)]">Ca hôm nay</p>
            <p className="mt-2 text-lg font-semibold">{primaryBranch.scheduledCount}</p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Đã xếp ca · {primaryBranch.branchName}
            </p>
            <Link
              href="/attendance/schedules"
              className="mt-2 inline-block text-sm text-[var(--primary)]"
            >
              Lịch ca
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
