import { redirect } from "next/navigation";

import type { Study } from "@/features/studio/types";
import { supabaseServer } from "@/lib/supabase/server";

export type Workspace = { id: string; name: string; plan: "free" | "solo" | "team"; role: "owner" | "editor" | "reviewer" };

// The signed-in owner, editor or reviewer, or a redirect to sign in.
// Field agents (anonymous sessions) are sent to the field app instead.
export async function requireMember() {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) redirect("/studio/login");
  if (user.is_anonymous) redirect("/f");

  const { data: rows } = await supabase
    .from("members")
    .select("role, workspaces(id, name, plan)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  const workspaces: Workspace[] = (rows ?? []).flatMap((r) => {
    const w = r.workspaces as unknown as { id: string; name: string; plan: Workspace["plan"] } | null;
    return w ? [{ id: w.id, name: w.name, plan: w.plan, role: r.role as Workspace["role"] }] : [];
  });

  return { supabase, user, workspaces, workspace: workspaces[0] ?? null };
}

export async function requireWorkspace() {
  const ctx = await requireMember();
  if (!ctx.workspace) redirect("/studio/home");
  return { ...ctx, workspace: ctx.workspace };
}

export async function loadStudy(id: string) {
  const ctx = await requireWorkspace();
  const { data: study } = await ctx.supabase.from("studies").select("*").eq("id", id).maybeSingle();
  if (!study) redirect("/studio/home");
  return { ...ctx, study: study as Study };
}
