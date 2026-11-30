import type { Metadata } from "next";

import { LoginForm } from "@/features/studio/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <LoginForm linkError={Boolean(error)} />;
}
