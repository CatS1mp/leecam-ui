"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/network-error";
import { useLoginMutation } from "@/store/features/auth/authApi";

const schema = z.object({
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(1, "Nhập mật khẩu"),
});

type FormValues = z.infer<typeof schema>;

export function LoginForm() {
  const router = useRouter();
  const [login, { isLoading, error }] = useLoginMutation();
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: FormValues) {
    try {
      await login(values).unwrap();
      router.push("/");
    } catch {
      /* RTK error shown below */
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="mx-auto mt-24 flex w-full max-w-sm flex-col gap-4">
      <h1 className="text-xl font-semibold">Đăng nhập LEECAM</h1>
      <div className="flex flex-col gap-1">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" {...form.register("email")} />
        {form.formState.errors.email ? (
          <p className="text-sm text-red-600">{form.formState.errors.email.message}</p>
        ) : null}
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor="password">Mật khẩu</Label>
        <Input id="password" type="password" {...form.register("password")} />
        {form.formState.errors.password ? (
          <p className="text-sm text-red-600">{form.formState.errors.password.message}</p>
        ) : null}
      </div>
      {error ? <p className="text-sm text-red-600">{getApiErrorMessage(error)}</p> : null}
      <Button type="submit" disabled={isLoading}>
        {isLoading ? "Đang đăng nhập…" : "Đăng nhập"}
      </Button>
    </form>
  );
}
