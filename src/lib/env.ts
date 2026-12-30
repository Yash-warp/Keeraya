export interface SupabasePublicEnv {
  url: string;
  key: string;
  isConfigured: boolean;
}

export function getSupabasePublicEnv(): SupabasePublicEnv {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    process.env.EXT_PUBLIC_SUPABASE_URL?.trim() ||
    "";
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    "";

  const isConfigured = Boolean(url && key && url.startsWith("https://"));

  return { url, key, isConfigured };
}
