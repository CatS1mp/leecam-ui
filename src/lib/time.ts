const VN_TZ = "Asia/Ho_Chi_Minh";

/** Current clock HH:mm in Vietnam (business calendar). */
export function nowVnHm(): string {
  return new Date().toLocaleTimeString("en-GB", {
    timeZone: VN_TZ,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

/**
 * Build ISO instant from calendar date + HH:mm interpreted in Asia/Ho_Chi_Minh.
 * VN has no DST — fixed +07:00.
 */
export function vnDateTimeToInstant(dateYmd: string, timeHm: string): string {
  const hm = timeHm.length === 5 ? `${timeHm}:00` : timeHm;
  return `${dateYmd}T${hm}+07:00`;
}
