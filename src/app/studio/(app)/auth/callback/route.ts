import { NextResponse, type NextRequest } from "next/server";

import { supabaseServer } from "@/lib/supabase/server";

// Magic-link sign-in lands here: swap the code for a session, join any
// workspaces this email was invited to, then open the Studio.
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  if (!code) return NextResponse.redirect(new URL("/studio/login?error=link", url.origin));

  const supabase = await supabaseServer();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(new URL("/studio/login?error=link", url.origin));
  await supabase.rpc("accept_invites");
  return NextResponse.redirect(new URL("/studio/home", url.origin));
}
