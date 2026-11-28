import * as React from "react";

import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-9 w-full rounded-md border border-neutral-200 bg-white px-3 py-1 text-sm outline-none focus-visible:ring-2 focus-visible:ring-neutral-900",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
