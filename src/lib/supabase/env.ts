// Study Studio talks to Supabase with the public (publishable) key only.
// Every read and write is checked by row-level security in the database.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const studioConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
