"use client";

import { useRouter } from "next/navigation";

import { supabaseBrowser } from "@/lib/supabase/client";

export function SignOutButton({ to = "/studio/login" }: { to?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={async () => {
        await supabaseBrowser().auth.signOut();
        router.replace(to);
        router.refresh();
      }}
      className="rounded-[10px] px-3 py-2 text-[13px] font-semibold text-eri-grey-11 hover:bg-eri-grey-3 hover:text-eri-ink"
    >
      Sign out
    </button>
  );
}
