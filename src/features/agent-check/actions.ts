"use server";

import { visitorKey } from "@/features/agent-check/visitor";
import { supabaseServer } from "@/lib/supabase/server";

export async function shareArea(check: string, lat: number, lng: number) {
  await (await supabaseServer()).rpc("add_check_area", { p_check: check, p_lat: lat, p_lng: lng });
}

export async function reportAgent(code: string, check: string | null, message: string, phone: string) {
  const { data, error } = await (await supabaseServer()).rpc("report_check", {
    p_code: code,
    p_message: message.slice(0, 1000),
    p_phone: phone.slice(0, 30),
    p_check: check,
    p_client: await visitorKey(),
  });
  return !error && data === true;
}
