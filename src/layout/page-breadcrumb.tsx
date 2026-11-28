"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";

import { useMenuQuery } from "@/store/features/auth/authApi";

export function PageBreadcrumb() {
  const pathname = usePathname();
  const { data: menu = [] } = useMenuQuery();

  const crumbs = useMemo(() => {
    if (pathname === "/") return [{ label: "Trang chủ" }];
    for (const group of menu) {
      for (const child of group.children ?? []) {
        if (child.path && (pathname === child.path || pathname.startsWith(`${child.path}/`))) {
          return [{ label: group.name }, { label: child.name }];
        }
      }
      if (group.path && pathname === group.path) {
        return [{ label: group.name }];
      }
    }
    return [{ label: "Trang chủ", href: "/" }, { label: pathname }];
  }, [menu, pathname]);

  if (pathname === "/" || crumbs.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="mb-4 text-sm text-[var(--muted)]">
      {crumbs.map((c, i) => (
        <span key={`${c.label}-${i}`}>
          {i > 0 ? <span className="mx-1">/</span> : null}
          {"href" in c && c.href && i < crumbs.length - 1 ? (
            <Link href={c.href} className="text-[var(--primary)] hover:underline">
              {c.label}
            </Link>
          ) : (
            <span className={i === crumbs.length - 1 ? "text-[var(--foreground)]" : undefined}>
              {c.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
