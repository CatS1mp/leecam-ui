export function PagePlaceholder({ title }: { title: string }) {
  return (
    <div className="rounded-lg border border-[var(--border)] bg-white p-6">
      <h1 className="text-xl font-semibold text-[var(--foreground)]">{title}</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">Màn hình sẽ bổ sung ở bước sau.</p>
    </div>
  );
}
