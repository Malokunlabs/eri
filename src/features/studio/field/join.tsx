"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Frame } from "@/features/studio/field/field-home";
import { btn, Notice } from "@/features/studio/ui";
import { supabaseBrowser } from "@/lib/supabase/client";

// Opening an invite link signs this phone in as that field agent. The session
// is anonymous: no password, and it can only see what the agent is assigned.
export function JoinField({ token }: { token: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [tries, setTries] = useState(0);

  useEffect(() => {
    let live = true;
    (async () => {
      const sb = supabaseBrowser();
      const { data } = await sb.auth.getUser();
      if (data.user && !data.user.is_anonymous) {
        if (live) setError("You are signed in to Studio on this browser. Open this link on the agent's phone, or in a private window to test it.");
        return;
      }
      if (!data.user) {
        const { error } = await sb.auth.signInAnonymously();
        if (error) {
          if (live) setError(error.message);
          return;
        }
      }
      const { error } = await sb.rpc("claim_invite", { token });
      if (!live) return;
      if (error) setError(error.message);
      else router.replace("/f");
    })();
    return () => {
      live = false;
    };
  }, [token, router, tries]);

  return (
    <Frame>
      <h1 className="font-display text-[28px] font-semibold">{error ? "This link did not open" : "Setting up your field app"}</h1>
      {error ? (
        <div className="mt-4 flex flex-col gap-3">
          <Notice tone="error">{error}</Notice>
          <button type="button" className={btn.secondary} onClick={() => { setError(""); setTries((t) => t + 1); }}>Try again</button>
          <p className="text-[14px] text-eri-grey-11">If it keeps failing, ask your study owner for a new link.</p>
        </div>
      ) : (
        <p className="mt-3 text-[15px] text-eri-grey-11">One moment. This only happens once on this phone.</p>
      )}
    </Frame>
  );
}
